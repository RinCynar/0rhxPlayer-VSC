<div align="center">

# 🎵 0rhxPlayer

### A Lightweight Local Music Player for VS Code / VSCodium

**English** | [简体中文](README_zh.md)

</div>

---

## Features

- **Local Audio Playback**: FLAC / MP3 / WAV decoding via a Rust native module (rodio + symphonia), zero network requests.
- **Embedded Lyrics**: Read synchronized lyrics (ID3 USLT / FLAC "LYRICS" / Vorbis, LRC) with auto-scroll and bilingual display.
- **Embedded Artwork**: Show embedded album covers in the Artwork view.
- **Playback Controls**: Play / pause / previous / next, seek, playback speed, volume.
- **Play Queue**: Order / shuffle / repeat-one, add / remove / sort / clear.
- **System Media Control**: Control playback via system media controls (Media Session).
- **Local Library**: Import local folders, auto-scan FLAC / MP3 / WAV metadata.

## Download

Install from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=RinCynar.0rhxplayer), or download the VSIX from the [Releases page](https://github.com/RinCynar/0rhxPlayer-VSC/releases).

## Build (Development)

Requirements: Node.js, Rust, Deno, vsce.

```bash
# 1. Install dependencies
node .yarn/releases/yarn-4.2.2.cjs install

# 2. Build the Rust native module (Windows x64)
cd crates/native
cargo build --release --target x86_64-pc-windows-msvc
cp index.node ../../build/win32-x64.node

# 3. Build the bundle
cd ../..
deno run --allow-all scripts/build.mts --prod

# 4. Package
vsce package --no-dependencies
```

## License

Distributed under the [MIT License](LICENSE).