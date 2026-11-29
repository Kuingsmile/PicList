# Supported preview formats / 支持预览的文件格式

## Images / 图片

| View / 视图 | Extensions / 扩展名 |
| --- | --- |
| Cloud storage and gallery / 云存储和相册 | `.avif`, `.bmp`, `.gif`, `.ico`, `.jpeg`, `.jpg`, `.png`, `.svg`, `.webp` |
| Additional gallery formats / 相册额外支持的格式 | `.apng`, `.jfif`, `.jxl` (JPEG XL), `.pjp`, `.pjpeg` |

The gallery has a dedicated JPEG XL decoder. Cloud storage uses the filename or, for some providers, image metadata to identify images. [Gallery image formats](src/renderer/utils/galleryPreview.ts) · [Cloud storage image extensions](src/main/utils/filesystem.ts)

相册使用专用解码器预览 JPEG XL。云存储根据文件名识别图片，部分平台也使用图片元数据。

## Cloud storage documents and text / 云存储文档和文本

| Preview / 预览 | Extensions or filenames / 扩展名或文件名 |
| --- | --- |
| PDF | `.pdf` |
| Markdown | `.md`, `.markdown` |
| Plain text and data / 纯文本和数据 | `.csv`, `.json`, `.log`, `.tsv`, `.txt`, `.xml`, `.yaml`, `.yml`, `LICENSE` |
| Source code and scripts / 源代码和脚本 | `.applescript`, `.bat`, `.c`, `.cjs`, `.cmd`, `.cpp`, `.css`, `.dart`, `.go`, `.h`, `.hpp`, `.htm`, `.html`, `.java`, `.js`, `.jsx`, `.mjs`, `.php`, `.ps1`, `.py`, `.rc`, `.sh`, `.ts`, `.tsx`, `.vue` |
| Configuration / 配置文件 | `.condarc`, `.conf`, `.config`, `.eslintignore`, `.gitattributes`, `.gitconfig`, `.gitignore`, `.gitkeep`, `.gitmodules`, `.ini`, `.lock`, `.prop`, `.properties`, `.yarnrc` |

Filename matching is case-insensitive. 文件名匹配不区分大小写。[Text file list / 文本文件列表](src/shared/bucketText.ts) · [Preview selection / 预览类型选择](src/renderer/manage/composables/useBucketFilePreview.ts)

## Cloud storage media / 云存储音视频

| Preview / 预览 | Extensions / 扩展名 |
| --- | --- |
| Audio / 音频 | `.aac`, `.flac`, `.m4a`, `.mp3`, `.ogg`, `.wav` |
| Video / 视频 | `.3g2`, `.3gp`, `.amv`, `.asf`, `.avi`, `.flv`, `.m2ts`, `.m4v`, `.mkv`, `.mov`, `.mp4`, `.mpeg`, `.mpg`, `.mts`, `.mxf`, `.ogv`, `.rm`, `.rmvb`, `.vob`, `.webm`, `.wmv` |

The extension selects the player. Playback depends on the codecs available in Electron. 扩展名决定使用哪种播放器，实际播放取决于 Electron 支持的编解码器。[Audio and video lists / 音视频格式列表](src/renderer/manage/utils/fileTypes.ts)
