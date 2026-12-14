## 🎉 [v3.7.1] Release Notes

### 🐛 Bug Fixes

- Fixed an issue where Lsky Pro configuration could not be loaded.

## 🎉 [v3.7.0] Release Notes

This release restores the built-in local file server, adds gallery tags, watermark presets and random watermarks, online text editing and a redesigned File Info dialog in Cloud Management, and a redesigned PicBed switcher. It also upgrades the gallery sync format, significantly speeds up gallery queries, cloud transfer queues, and SFTP previews, and updates PicList-Core to v3.2.0.

### ⚠️ Important Changes

- Updated runtime and build dependencies. Development and standalone PicList-Core 3.1+ CLI/server usage now require Node.js `24.15.0` or newer (or Node 26+).
- Upgraded gallery sync to the `v2` format. **Once a gallery is saved in `v2` format, every device syncing it must update to a PicList version that supports `v2`; older clients cannot sync `v2` bundles.**
- Restored the built-in local file server (off by default).

### ✨ New Features

#### 🖼️ Gallery and Image Processing

- Added gallery tags: add, edit, and batch-manage tags on images, filter and sort by tag (including untagged), view tags across gallery views, and sync them during gallery sync.
- Added watermark presets and random watermarks: save, load, edit, and duplicate text or image presets with a live sample preview, and pick randomly from checked presets on each upload. Text watermarks now support fixed font sizes (`0` scales with image width) plus `{filename}` and date/time placeholders.
- Added browser drag-and-drop image parsing on the Upload page and Mini Window so images dragged directly from web pages can be uploaded by URL.
- Added clockwise rotation in the image preview modal.

#### ☁️ Cloud Management

- Added inline text, code, and Markdown viewing and editing (S3, GitHub, WebDAV, Local, and SFTP) with rendered/source toggle, line wrapping, Save to storage, and unsaved-changes prompts.
- File Info dialog: added a clickable thumbnail preview header, one-click path/link copying and "Open in browser", categorized localized metadata sections (General, Links, Additional metadata), metadata search filtering, and a syntax-highlighted raw JSON view.
- Added cancelable, retryable downloads with per-account and global concurrency limits, a memory budget setting, failed-only and interrupted-download retries, and "Show in folder". Removed the "Clear all" task button from bucket transfer panels for safety.
- Added a staged upload panel (drag-and-drop folders/files and remove items), a single-file rename dialog (with extension editing), recursive folder deletion warnings, and automatic folder cache refreshes after file changes.
- Added a file context menu, Shift-range selection, keyboard shortcuts (`Space` to preview, `Enter` to open, arrow keys, `F11` full screen), improved reverse-selection and presigned thumbnail display, navigation starting from the configured `baseDir`, and an S3 fallback that lists configured bucket names when credentials lack `ListBuckets` permission.

#### 🎨 UI and Interaction

- Added UI font scaling (`90%`–`125%`) in System Settings.
- Improved plugin update handling to flag and update only plugins with newer versions available and prevent duplicate concurrent installs.
- Polished theme styles and keyboard navigation across Plugin, ShortKey, Gallery, and Bucket pages, and localized main-process auto-update notifications.

#### 🌐 Services and Updates

- Restored the built-in local file server with directory browsing, HTTP byte-range requests (`Range` / `206`), `ETag` (`304`) caching, loopback `Host` checks, and symlink boundary checks.
- Windows auto-updates now download the full installer in one pass instead of trying differential updates first.
- Improved URL filename extraction (single decode, keeps unsafe escapes, handles Windows reserved names) and dynamic URL image type detection (`wx_fmt`, `Content-Type`, and magic numbers).
- Improved upload server port retries when Windows rejects an exclusively bound port (`EACCES`).
- Allowed empty tokens in Lsky Pro for guest uploads; improved upload error handling for Upyun, Qiniu, and Tencent Cloud COS; included `s3Object` (`bucket` and raw `key`) in S3 upload results; standalone `picgo-server` now exits with status `1` on invalid startup.

### 🚀 Performance

- Improved SFTP file preview performance by streaming through a dedicated `piclist-preview://` protocol with HTTP `Range` (`206`) support for audio and video media instead of buffering entire files over IPC.
- Moved gallery filtering, sorting, and regex search to a reusable background worker with batched indexing, cached sort orders, and cancellation of superseded queries; loaded visible gallery rows on demand, eliminated redundant queries on mount/reactivation, revalidated only changed items, and kept local edits unblocked while fetching remote sync previews.
- Sped up batch uploads and recovery by cutting redundant buffer copies, batching gallery inserts, grouping recovery journal checkpoints, and keeping recovery receipts if journal writes fail.
- Reduced clipboard polling overhead by hashing compressed PNG/JPEG payloads directly and verifying file paths asynchronously with a timeout so slow network shares don't freeze the app.
- Moved `.jxl` preview decoding to a worker pool with preview caching; lazy-loaded locales, the Cloud Management store, and settings tabs, and switched to native media previews.
- Debounced mini-window position saves and buffered local log writes to reduce synchronous disk I/O.

### 🐛 Bug Fixes

#### 📤 Uploads, Gallery, and Settings

- Fixed gallery cloud deletion targeting the wrong S3 key (preferring `s3Object` and aligning prefix matching), fixed Huawei Cloud OBS cloud deletion failing on special filenames or paths, and improved Alist deletion token retrieval, URL normalization, and path validation.
- Fixed gallery "Copy URL" double-encoding links already encoded by PicList-Core, and fixed post-upload cleanup deleting the destination file on Local uploads.
- Automatically cleans up leftover temporary upload payloads in the gallery database on startup (after backing it up) for better `autoback` plugin compatibility.
- Fixed gallery sync journal locking on volumes without hard links (such as FAT/exFAT), kept conflict choices across repeated sync previews, and fixed Gitee and WebDAV settings sync issues.
- Fixed advanced-rename preview for folder-only templates like `{localFolder}`, disabled timestamp rename when advanced rename is enabled, blocked duplicate profile names per uploader (showing Profile IDs in the list), removed unsupported Sharp output formats, and masked short-URL token inputs.
- Fixed fresh Traditional Chinese installations mixing two Chinese language variants.

#### ☁️ Cloud Management

- Confined Local, SFTP, and WebDAV operations to their configured directories, blocked unsafe same-key renames, and deduplicated upload file selections.
- Fixed WebDAV Digest authentication and ensured failed download retries are reported.
- Fixed an S3 region lookup error hiding all later buckets, an S3 folder entry blocking its own download, and S3 folder markers appearing as phantom unnamed files.
- Fixed Tencent Cloud COS ignoring the concurrent download limit, failing to create non-private buckets, and presigned URL signing/error handling (including custom domains), and fixed disabling folder preservation still creating subfolders when filenames contained slashes.
- Fixed a single network error stalling a private GitHub download batch, truncated GitHub upload paths, GitHub writing to the wrong repository, GitHub auto-import and branch/tree URL encoding, and optimized folder-delete SHA lookup; isolated download task IDs per region/repo.
- Fixed Upyun pagination looping endlessly when `x-upyun-list-iter` is missing and fixed Upyun bulk rename issues.
- Fixed account names containing dots (`.`) breaking Cloud Management, unhandled custom-domain rejections freezing the bucket page, and unexpected scrolling on the Manage login page.
- Fixed public links truncating keys at `#`, double-encoding pre-encoded URLs, and batch rename altering literal `$` sequences.

#### 🌐 Server and API

- Fixed multipart uploads corrupting accented and UTF-8 filenames, and split multi-byte UTF-8 characters in JSON upload/delete requests missing existing files.
- Fixed "Copy API" generating unusable addresses after port fallback or on `0.0.0.0` / `::`, warned when the upload server is stopped, and fixed saving an empty upload server host resetting server configuration.

#### ⚙️ PicList-Core (v3.0.0 → v3.2.0)

- Fixed resizing and watermarking ignoring EXIF orientation, PNG processing at quality `100` triggering 256-color palette quantization, and rotating/resizing JPEG or GIF image watermarks losing alpha transparency.
- Fixed EXIF removal for animated AVIF, cleared the WebP `VP8X` EXIF flag when stripping EXIF, and ensured pending EXIF removal still runs if watermarking fails.
- Fixed watermarks only showing on the last frame of animated GIFs, loading built-in image watermark assets from Electron `app.asar`, and the TUI connection check using a PNG Sharp couldn't decode.
- Fixed `{localFolder}`-only rename templates breaking Local uploads, filename templates altering literal `$`, and generated batch filenames overwriting each other.
- Fixed S3 failing on `proxy: null` and an AWS S3 client memory leak during uploads, and fixed Qiniu download links dropping everything after `#`.
- Fixed saving the CLI/TUI compression form wiping existing conversion/uploader rules, editing an inactive uploader in the TUI switching the active uploader, TUI text pasting, and Lsky Pro `permission` config normalization when editing profiles.
- Fixed `picgo-server` silently falling back to the default uploader when a named profile was invalid or missing, UTF-8 handling in multipart/JSON requests, and Linux/Windows/WSL clipboard helper scripts.
- Fixed `exports`-only plugins failing to load, plugin install/uninstall/update exit status handling when `npm` terminates via signal, legacy `ctx.request` compatibility (`baseUrl`, `json: false`, proxy tunneling, and `Buffer` responses being corrupted into JSON), and a broken lifecycle script skipping sibling scripts in the same stage.
