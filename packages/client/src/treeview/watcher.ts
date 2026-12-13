import { RelativePattern, workspace } from "vscode";
import type { FileSystemWatcher } from "vscode";
import { watch } from "node:fs";
import type { FSWatcher } from "node:fs";
import { resolve } from "node:path";
import { LocalProvider } from "./local.js";

/**
 * Audio extensions this app cares about, matched case-insensitively. The
 * supported containers (WAVE/FLAC/MPEG) are filtered inside LocalProvider._parse.
 */
const AUDIO_EXT = /\.(?:flac|mp3|m4a|aac|wav)$/i;

/**
 * How long to wait (ms) after the last file event before firing a single
 * LocalProvider.refresh(). Data mutations (addFile/removeFile) apply
 * immediately so the in-memory cache stays correct; only the UI refresh is
 * debounced (trailing) to coalesce bursts.
 */
const REFRESH_DEBOUNCE_MS = 400;

/**
 * A very noisy debounce window (more than this many audio events, e.g. a
 * recursive copy or rename) is treated as a whole-subtree change. No separate
 * rescan is performed because no folder-level cache reset is exported here
 * (local.ts is out of scope); the accumulated addFile/removeFile mutations
 * already reflect the entire batch, so a single refresh suffices.
 */
const SUBTREE_EVENT_THRESHOLD = 20;

/** One folder's active watcher handle and its pending debounce state. */
interface FolderWatcher {
  /** The underlying OS / VS Code watcher. */
  watcher: FileSystemWatcher | FSWatcher;
  /** The active debounce timer for refresh, or undefined when idle. */
  timer?: NodeJS.Timeout;
  /** Audio events counted in the current debounce window. */
  eventCount: number;
}

/**
 * Manages one recursive file watcher per library folder and routes file events
 * to LocalProvider.addFile / removeFile, debouncing the UI refresh.
 *
 * Primary mechanism: VS Code createFileSystemWatcher with a RelativePattern.
 * Node fs.watch (recursive) is used ONLY as a documented fallback for folders
 * outside the workspace, which VS Code's watcher cannot watch.
 */
export class LibraryWatcher {
  private static _instance: LibraryWatcher;

  private readonly _watchers = new Map<string, FolderWatcher>();

  static getInstance(): LibraryWatcher {
    return this._instance || (this._instance = new LibraryWatcher());
  }

  /** Create a recursive watcher for a library folder. Idempotent per folder. */
  start(folder: string): void {
    if (this._watchers.has(folder)) return;
    this._watchers.set(folder, {
      watcher: this._createWatcher(folder),
      eventCount: 0,
    });
  }

  /** Dispose and forget the watcher for one folder. */
  disposeFolder(folder: string): void {
    const handle = this._watchers.get(folder);
    if (!handle) return;
    if (handle.timer) clearTimeout(handle.timer);
    const { watcher } = handle;
    if ("dispose" in watcher) watcher.dispose();
    else watcher.close();
    this._watchers.delete(folder);
  }

  /** Dispose every tracked watcher and timer (used on extension deactivate). */
  disposeAll(): void {
    for (const folder of [...this._watchers.keys()]) this.disposeFolder(folder);
  }

  private _createWatcher(folder: string): FileSystemWatcher | FSWatcher {
    // Primary: VS Code recursive watcher over audio files under the folder.
    try {
      const watcher = workspace.createFileSystemWatcher(
        new RelativePattern(folder, "**/*.{flac,mp3,m4a,aac,wav}")
      );
      watcher.onDidCreate((uri) => this._onFileEvent(folder, uri.fsPath, "create"));
      watcher.onDidDelete((uri) => this._onFileEvent(folder, uri.fsPath, "delete"));
      watcher.onDidChange((uri) => this._onFileEvent(folder, uri.fsPath, "change"));
      return watcher;
    } catch {
      // Fallback: out-of-workspace absolute dirs that VS Code cannot watch.
      // fs.watch(recursive) covers the whole subtree; filename is folder-relative.
      const watcher = watch(folder, { recursive: true }, (eventType, filename) => {
        if (typeof filename !== "string") return;
        const abspath = resolve(folder, filename);
        if (eventType === "rename") this._onFileEvent(folder, abspath, "delete");
        else this._onFileEvent(folder, abspath, "change");
      });
      return watcher;
    }
  }

  /** Route a single file event to LocalProvider and schedule a debounced refresh. */
  private _onFileEvent(folder: string, abspath: string, kind: "create" | "delete" | "change"): void {
    // Only audio paths, case-insensitive, and only those under the watched folder.
    if (!AUDIO_EXT.test(abspath) || !this._isUnder(folder, abspath)) return;

    const handle = this._watchers.get(folder);
    if (!handle) return;

    if (kind === "delete") {
      // Rename-away is a delete; a subsequent create handles the new name.
      LocalProvider.removeFile(abspath);
    } else {
      // create and change both map to a parse/upsert. addFile guards duplicates
      // and replaces the cached item with freshly parsed metadata.
      void LocalProvider.addFile(folder, abspath);
    }

    // Whole-subtree burst heuristic: count events per window. A very noisy
    // window is still fully reflected by the mutations above, so a single
    // debounced refresh covers it; no separate rescan is performed (documented
    // above — no exported folder-level cache reset exists in this task's scope).
    handle.eventCount += 1;
    if (handle.eventCount > SUBTREE_EVENT_THRESHOLD) {
      LocalProvider.refresh();
    }

    // Trailing debounce: reset the timer on every event; fire refresh() once
    // after the burst settles.
    if (handle.timer) clearTimeout(handle.timer);
    handle.timer = setTimeout(() => {
      const current = this._watchers.get(folder);
      if (!current) return;
      if (current.timer) clearTimeout(current.timer);
      current.timer = undefined;
      current.eventCount = 0;
      LocalProvider.refresh();
    }, REFRESH_DEBOUNCE_MS);
  }

  /** True when abspath is folder itself or under it (path-component safe). */
  private _isUnder(folder: string, abspath: string): boolean {
    const base = folder.replace(/[\\/]+$/, "");
    return abspath === base || abspath.startsWith(base + "\\") || abspath.startsWith(base + "/");
  }
}
