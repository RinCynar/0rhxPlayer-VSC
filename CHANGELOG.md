# Change Log

## [1.0.4] - 2026-12-19

### Function
- Word-level (karaoke) lyric highlighting
- Japanese (ja) localization
- Playback settings: volume, playback speed, lyric delay, and lyric font size
- Incremental library watching: the library view updates as files are added, changed, or removed without a full rescan

---

## [1.0.2] - 2026-10-07

### Function
- CI release workflow: tag-triggered GitHub Actions that build the Rust native module, bundle, package the VSIX, and create a GitHub Release
- Repository renamed to [0rhxPlayer-VSC](https://github.com/RinCynar/0rhxPlayer-VSC): frees the main repository name for the Desktop / Android projects; `package.json` repository, README links, and git remote updated in sync (GitHub redirects the old address, so old links still work)
- Native module rebuilt: `build/win32-x64.node` previously lagged behind the last change to `player.rs`; now recompiled from the latest source, so the 1.0.2 VSIX carries a native binary matching the source
- Native crate version aligned with the extension version (1.0.2)

### Fix
- README install instructions version updated to `release-1.0.2.vsix`

---

## [1.0.1] - 2026-08-10

### Function
- Restore playback state after reload: when switching folders or reloading the extension, the shared server keeps playing; a reconnecting window automatically syncs the current song and restores the Artwork cover, Lyric, and status bar

### Fix
- Seek Forward / Seek Backward ineffective on some FLAC files: symphonia cannot seek in place on certain FLAC files; now falls back to reloading the file and seeking to the target time when in-place seek fails
- Local library list residue: previously stored in VS Code global state, so it returned after uninstall/reinstall even when `~/.0rhx/Player` was deleted; now moved to `~/.0rhx/Player/libraries.json`, managed with the local data directory
- Songs view empty on init: actively scans all library directories on startup to populate the Songs view
- Lyric view showed a nonexistent `~` placeholder lyric line: skip placeholder lines when rendering; show "No synchronized lyric" when there is no lyric
- Closing a single window or opening a new folder interrupted playback: now exits the playback process only 5 seconds after all VSCodium windows close; closing one window or opening a new one in between does not interrupt playback
- View state not persisted: added stable ids to TreeView elements so expand/collapse state and sizes survive across sessions
- Songs item format: adjusted to `title` (normal size) + `author` (small, translucent, shown via description)
- Songs view empty on init: wait for library directory registration before the full scan, to avoid scanning an empty directory list
- Music stopped too slowly after closing VSCodium: exit wait shortened from 5 to 3 seconds, parent-process check interval shortened to 1.5 seconds
- Lyric view empty after reload: Lyric / Artwork views cache recent data and re-send lyric and cover when the view is created after playback resumes
- Playback interrupted when reloading a large project: pause output immediately while disconnected and keep the process for 20 seconds for reconnect; resume playback automatically after reconnect (progress kept)

---

## [1.0.0] - 2026-08-10

First release version.

### Changed
- All local config and cache files consolidated under `$HOME/.0rhx/Player` (including logs, queue archive, etc.)
- IPC namespace rebranded to `rhx-player-1.0.0`
- Removed unused Rust crates (wasm / wasi / macmedia) and the cross-compile / CI release workflow
- Embedded lyric parsing results cached by path; repeat playback no longer re-parses metadata

---

## [0.0.3] - 2026-08-10

### Function
- New Songs view: aggregates all songs in the library, `title - author` format, sorted by title
- New Lyric view: reads synchronized lyrics embedded in the music file and displays them with auto-scroll and bilingual support (translation on a new line, small size, translucent)
- New Artwork view: reads the embedded album cover and displays it, scaled to fit a square area

### Changed
- View order adjusted to: Songs, Lyric, Artwork, Queue, Library
- LOCAL LIBRARY view renamed to LIBRARY
- Status bar song button now shows only the title (removed expanded info and detail commands)
- Status bar added a one-line lyric area: shows the original line only, hides automatically when there is no lyric or non-scrolling lyric
- Removed `.lrc` file lyric parsing; now reads lyrics embedded in the audio file

---

## [0.0.2] - 2026-08-10

### Changed
- Made fully local: removed all online features and dependencies (login, account, playlist plaza, radio, comments, charts, search, NetEase API, etc.)
- Removed the Account view and the wasm player; forced native decoding
- Local IPC kept only as an in-process socket; no network requests

### Fix
- Fixed local library commands not registered (`newLocalLibrary` / `refreshLocalLibrary`)
- Fixed background process lingering and music continuing after closing VSCodium (parent-process liveness check)
- Fixed needing two clicks on first play (completed init signal)

---

## [0.0.1] - 2026-08-10

### Function
- Initial version, based on cloudmusic-vscode's implementation logic and visual design
- Brand rename: extension id `rincynar.0rhxplayer`, display name 0rhxPlayer
- Native decoding (Rust rodio + symphonia): FLAC / MP3 / WAV
- Local play queue, status bar playback controls, system media controls (Media Session)