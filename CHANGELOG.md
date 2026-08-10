# Change Log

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