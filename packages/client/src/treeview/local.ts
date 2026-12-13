import { EventEmitter, ThemeIcon, TreeItem, TreeItemCollapsibleState } from "vscode";
import type { PlayTreeItem, PlayTreeItemData } from "./index.js";
import type { TreeDataProvider, TreeView } from "vscode";
import { readdir, stat } from "node:fs/promises";
import type { IAudioMetadata } from "music-metadata";
import { MUSIC_CACHE_DIR } from "../constant/index.js";
import type { NeteaseTypings } from "api";
import { parseFile } from "music-metadata";
import { resolve } from "node:path";

const supportedType: Set<string> = new Set(["WAVE", "FLAC", "MPEG"]);

type Content = LocalFileTreeItem | LocalLibraryTreeItem;

export class LocalProvider implements TreeDataProvider<Content> {
  private static readonly _folders: Set<string> = new Set();

  private static _instance: LocalProvider;

  private static readonly _files = new Map<string, LocalFileTreeItem[]>();

  private static _actions = new WeakMap<
    LocalLibraryTreeItem,
    { resolve: (value: PlayTreeItemData[]) => void; reject: () => void }
  >();

  readonly view!: TreeView<Content>;

  _onDidChangeTreeData = new EventEmitter<LocalLibraryTreeItem | void>();

  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  static getInstance(): LocalProvider {
    return this._instance || (this._instance = new LocalProvider());
  }

  static async addFolder(path: string): Promise<string[] | undefined> {
    if (!this._folders.has(path)) {
      try {
        if ((await stat(path)).isDirectory()) {
          this._folders.add(path);
          this.refresh();
          return [...this._folders];
        }
      } catch {}
    }
    return;
  }

  static deleteFolder(path: string): string[] | undefined {
    if (this._folders.has(path)) {
      this._folders.delete(path);
      this._files.delete(path);
      this.refresh();
      return [...this._folders];
    }
    return;
  }

  static refresh(): void {
    this._instance._onDidChangeTreeData.fire();
  }

  static get folders(): readonly string[] {
    return [...this._folders];
  }

  /** All scanned songs across every library folder. */
  static get allFiles(): readonly LocalFileTreeItem[] {
    return [...this._files.values()].flat();
  }

  /** Scan every library folder (including the default cache dir) so the Songs view is populated. */
  static async scanAll(): Promise<void> {
    const roots = [MUSIC_CACHE_DIR, ...this._folders];
    await Promise.allSettled(roots.map((folder) => this._scan(folder)));
    this.refresh();
  }

  /** Scan a single folder and cache the results by folder path. */
  private static async _scan(folder: string): Promise<LocalFileTreeItem[]> {
    if (this._files.has(folder)) return this._files.get(folder) ?? [];
    const items: LocalFileTreeItem[] = [];
    const folders: string[] = [folder];
    try {
      while (folders.length) {
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        const dir = folders.pop()!;
        const dirents = await readdir(dir, { withFileTypes: true });
        const paths: string[] = [];

        for (const dirent of dirents) {
          if (dirent.isDirectory()) folders.push(resolve(dir, dirent.name));
          else if (dirent.isFile() && /\.(?:flac|mp3|m4a|aac|wav)$/i.test(dirent.name))
            paths.push(resolve(dir, dirent.name));
        }

        for (const abspath of paths) {
          const element = await this._parse(abspath);
          if (element) items.push(element);
        }
      }
    } catch {}
    this._files.set(folder, items);
    return items;
  }

  /** Parse, filter, and build a single cached item, or return undefined if unsupported. */
  private static async _parse(abspath: string): Promise<LocalFileTreeItem | undefined> {
    let meta: IAudioMetadata;
    try {
      meta = await parseFile(abspath, { duration: true, skipCovers: true });
    } catch {
      return;
    }

    const { common, format } = meta;
    if (!format.container || !supportedType.has(format.container) || format.codecProfile?.startsWith("AAC"))
      return;

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const filename = abspath.split(/[\\/]/).pop()!;
    const item = {
      filename,
      abspath,
      container: format.container,
      itemType: <const>"l",
      name: common.title || filename,
      alia: [],
      id: 0,
      al: { id: 0, name: common.album ?? "", picUrl: "" },
      ar: (common.artists ?? [common.artist ?? ""]).map((name) => ({ name, id: 0 })),
      dt: format.duration ? format.duration * 1000 : 480000,
      mv: undefined,
    };

    return LocalFileTreeItem.new(item);
  }

  /** Add a single parsed audio file to its folder cache, guarding against duplicates. */
  static async addFile(folder: string, abspath: string): Promise<void> {
    const element = await this._parse(abspath);
    if (!element) return;
    const files = this._files.get(folder) ?? [];
    if (!files.some((file) => file.data.abspath === abspath)) files.push(element);
    this._files.set(folder, files);
  }

  /** Remove a file by abspath from every folder cache that holds it. */
  static removeFile(abspath: string): void {
    for (const [folder, files] of this._files) {
      const next = files.filter((file) => file.data.abspath !== abspath);
      if (next.length !== files.length) this._files.set(folder, next);
    }
  }

  static async refreshLibrary(element: LocalLibraryTreeItem, hard?: boolean): Promise<readonly PlayTreeItemData[]> {
    if (hard) this._files.delete(element.label);
    const old = this._actions.get(element);
    old?.reject();
    return new Promise((resolve, reject) => {
      this._actions.set(element, { resolve, reject });
      this._instance._onDidChangeTreeData.fire(element);
      void this._instance.view.reveal(element, { expand: true });
    });
  }

  getTreeItem(element: LocalFileTreeItem | LocalLibraryTreeItem): LocalFileTreeItem | LocalLibraryTreeItem {
    return element;
  }

  async getChildren(element?: LocalLibraryTreeItem): Promise<(LocalFileTreeItem | LocalLibraryTreeItem)[]> {
    if (!element) return [MUSIC_CACHE_DIR, ...LocalProvider._folders].map((folder) => new LocalLibraryTreeItem(folder));

    const action = LocalProvider._actions.get(element);
    LocalProvider._actions.delete(element);

    const items = await LocalProvider._scan(element.label);
    action?.resolve(items.map(({ data }) => data));
    return items;
  }

  getParent(element: Content): undefined | LocalLibraryTreeItem {
    if (element instanceof LocalLibraryTreeItem) return;
    for (const [library, files] of LocalProvider._files)
      if (files.includes(element)) return new LocalLibraryTreeItem(library);
    throw Error(`{element.data.filename} not found`);
  }
}

export class LocalLibraryTreeItem extends TreeItem {
  declare readonly label: string;

  declare readonly tooltip: string;

  override readonly iconPath = new ThemeIcon("file-directory");

  override readonly contextValue = "LocalLibraryTreeItem";

  constructor(label: string) {
    super(label, TreeItemCollapsibleState.Collapsed);
    this.id = label;
    this.tooltip = label;
  }
}

export type LocalFileTreeItemData = NeteaseTypings.SongsItem & {
  filename: string;
  container: string;
  abspath: string;
  itemType: "l";
};

export class LocalFileTreeItem extends TreeItem implements PlayTreeItem {
  private static readonly _set = new Map<string, LocalFileTreeItem>();

  override readonly iconPath = new ThemeIcon("file-media");

  declare readonly label: string;

  override readonly description: string;

  override readonly tooltip: string;

  override readonly contextValue = "LocalFileTreeItem";

  private constructor(readonly data: LocalFileTreeItemData) {
    super(data.filename, TreeItemCollapsibleState.None);
    this.id = data.abspath;

    this.description = data.ar.map(({ name }) => name).join("/");
    this.tooltip = data.al.name;
  }

  override get valueOf(): string {
    return this.data.abspath;
  }

  static new(data: LocalFileTreeItemData): LocalFileTreeItem {
    let element = this._set.get(data.abspath);
    if (element) return element;
    element = new this(data);
    this._set.set(data.abspath, element);
    return element;
  }
}
