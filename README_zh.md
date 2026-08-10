<div align="center">

# 🎵 0rhxPlayer

### 适用于 VS Code / VSCodium 的轻量本地音乐播放器

[English](README.md) | **简体中文**

</div>

---

## 功能

- **本地音频播放**：Rust 原生模块（rodio + symphonia）解码 FLAC / MP3 / WAV，零网络请求。
- **嵌入歌词**：读取内嵌同步歌词（ID3 USLT / FLAC "LYRICS" / Vorbis，LRC 格式），自动滚动、双语显示。
- **嵌入封面**：在 Artwork 视图显示内嵌专辑封面。
- **播放控制**：播放 / 暂停 / 上一首 / 下一首、进度拖动、倍速、音量。
- **播放队列**：顺序 / 随机 / 单曲循环，添加 / 删除 / 排序 / 清空。
- **系统媒体控制**：通过系统媒体控件（Media Session）控制播放。
- **本地曲库**：导入本地文件夹，自动扫描 FLAC / MP3 / WAV 元数据。

## 下载

从 [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=RinCynar.0rhxplayer) 安装，或从 [Releases 页面](https://github.com/RinCynar/0rhxPlayer-VSC/releases) 下载 VSIX。

## 构建（开发环境）

环境要求：Node.js、Rust、Deno、vsce。

```bash
# 1. 安装依赖
node .yarn/releases/yarn-4.2.2.cjs install

# 2. 编译 Rust native 模块（Windows x64）
cd crates/native
cargo build --release --target x86_64-pc-windows-msvc
cp index.node ../../build/win32-x64.node

# 3. 构建 bundle
cd ../..
deno run --allow-all scripts/build.mts --prod

# 4. 打包
vsce package --no-dependencies
```

## License

基于 [MIT License](LICENSE) 发布。