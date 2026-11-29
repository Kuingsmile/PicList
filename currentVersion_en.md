## 🎉 [v3.7.0] Release Notes

This release restores the built-in local file server, adds gallery tags, watermark presets and random watermarks, online text editing in Cloud Management, UI scaling, and a redesigned PicBed switcher. It also speeds up gallery and cloud browsing and updates PicList-Core to v3.1.2.

### ⚠️ Important Changes

- Updated runtime and build dependencies (including Sharp `0.35.5`). Development and standalone PicList-Core 3.1 CLI/server usage now require Node.js `24.15.0` or newer (or Node 26+).
- Restored the built-in local file server (off by default; configure its own port and shared folder in Advanced Settings).

### ✨ New Features

#### 🖼️ Gallery and Image Processing

- Added gallery tags: add, edit, and batch-manage tags on images, filter and sort by tag (including untagged), view tags across gallery views, and sync them during gallery sync.
- Added watermark presets and random watermarks: save, load, edit, and duplicate text or image presets with a live sample preview, and pick randomly from checked presets on each upload. Text watermarks now support fixed font sizes (`0` scales with image width) plus `{filename}` and date/time placeholders.
- Added clockwise rotation (button or `R`) and pinch-to-zoom gestures in the image preview modal.

#### ☁️ Cloud Management

- Added inline text, code, and Markdown viewing and editing (S3, GitHub, WebDAV, Local, and SFTP) with rendered/source toggle, line wrapping, Save to storage, and unsaved-changes prompts.
- Added cancelable, retryable downloads with per-account and global concurrency limits, a memory budget setting, failed-only and interrupted-download retries, and "Show in folder".
- Added a staged upload panel (drag-and-drop folders/files and remove items), a single-file rename dialog (with extension editing), recursive folder deletion warnings, and automatic folder cache refreshes after file changes.
- Added a file context menu, Shift-range selection, keyboard shortcuts (`Space` to preview, `Enter` to open, arrow keys, `F11` full screen), and localized metadata labels in the File Info dialog.

#### 🎨 UI and Interaction

- Redesigned the PicBed switcher and Upload header with Pinned and Recent sections plus quick edit/manage links.
- Added UI font scaling (`90%`–`125%`) in System Settings.
- Polished theme styles and keyboard navigation across Plugin, ShortKey, Gallery, and Bucket pages, and localized main-process auto-update notifications.

#### 🌐 Services and Updates

- Restored the built-in local file server with directory browsing, HTTP byte-range requests (`Range` / `206`), `ETag` (`304`) caching, loopback `Host` checks, and symlink boundary checks.
- Windows auto-updates now download the full installer in one pass instead of trying differential updates first.
- Improved URL filename extraction (single decode, keeps unsafe escapes, handles Windows reserved names) and dynamic URL image type detection (`wx_fmt`, `Content-Type`, and magic numbers).
- Improved upload server port retries when Windows rejects an exclusively bound port (`EACCES`).
- S3 upload results now include `s3Object` (`bucket` and raw `key`); standalone `picgo-server` exits with status `1` on invalid startup.

### 🚀 Performance

- Sped up batch uploads and recovery by cutting redundant buffer copies, batching gallery inserts, grouping recovery journal checkpoints, and keeping recovery receipts if journal writes fail.
- Reduced clipboard polling overhead by hashing compressed PNG/JPEG payloads directly and verifying file paths asynchronously with a timeout so slow network shares don't freeze the app.
- Moved gallery regex search to a worker and loaded visible gallery rows on demand; gallery edits and sync now revalidate only changed items and keep local edits unblocked while fetching remote sync previews.
- Replaced Cloud Management transfer polling with incremental event updates, reused per-account clients across requests, cached bucket thumbnails, and prepared upload filenames asynchronously.
- Moved `.jxl` preview decoding to a worker pool with preview caching; lazy-loaded locales, the Cloud Management store, and settings tabs, and switched to native media previews.
- Debounced mini-window position saves and buffered local log writes to reduce synchronous disk I/O.

### 🐛 Bug Fixes

#### 📤 Uploads, Gallery, and Settings

- Fixed gallery cloud deletion targeting the wrong S3 key by preferring `s3Object` metadata and aligning prefix matching.
- Fixed gallery "Copy URL" double-encoding links already encoded by PicList-Core, and fixed post-upload cleanup deleting the destination file on Local uploads.
- Automatically cleans up leftover temporary upload payloads in the gallery database on startup (after backing it up) for better `autoback` plugin compatibility.
- Fixed gallery sync journal locking on volumes without hard links (such as FAT/exFAT) and kept conflict choices across repeated sync previews.
- Fixed advanced-rename preview for folder-only templates like `{localFolder}`, blocked duplicate profile names per uploader (showing Profile IDs in the list), and removed unsupported Sharp output formats.
- Fixed settings hydration triggering autosave, added port validation to server settings drafts, fixed password masking, script toggle saving, input prop forwarding, and migration failure feedback, and keyed favorites by both provider and ID.
- Fixed startup deleting readable config files that contain comments, remote settings restore reporting success on invalid configs, and fresh Traditional Chinese installs mixing two Chinese variants.

#### ☁️ Cloud Management

- Confined Local, SFTP, and WebDAV operations to their configured directories, blocked unsafe same-key renames, and deduplicated upload file selections.
- Fixed an S3 region lookup error hiding all later buckets and an S3 folder entry blocking its own download.
- Fixed Tencent Cloud COS ignoring the concurrent download limit, and disabling folder preservation still creating subfolders when filenames contained slashes.
- Fixed a single network error stalling a private GitHub download batch, truncated GitHub upload paths, and GitHub manager writing to the wrong repository; isolated download task IDs per region/repo.
- Fixed public links truncating keys at `#`, double-encoding pre-encoded URLs, and batch rename altering literal `$` sequences.

#### 🌐 Server and API

- Fixed multipart uploads corrupting accented and UTF-8 filenames, and split multi-byte UTF-8 characters in JSON upload/delete requests missing existing files.
- Fixed "Copy API" generating unusable addresses after port fallback or on `0.0.0.0` / `::`, and warned when the upload server is stopped.

#### ⚙️ PicList-Core (v3.0.0 → v3.1.2)

- Fixed S3 failing on `proxy: null` and loading built-in image watermark assets from Electron `app.asar`.
- Fixed `{localFolder}`-only rename templates breaking Local uploads, filename templates altering literal `$`, and generated batch filenames overwriting each other.
- Fixed watermarks only showing on the last frame of animated GIFs and the TUI connection check using a PNG Sharp couldn't decode.
- Fixed saving the CLI/TUI compression form wiping existing conversion/uploader rules, and editing an inactive uploader in the TUI switching the active uploader.
- Fixed `picgo-server` silently falling back to the default uploader when a named profile was invalid or missing, plus UTF-8 handling in multipart/JSON requests.
- Fixed Qiniu download links dropping everything after `#`.
- Fixed `exports`-only plugins failing to load, legacy `ctx.request` compatibility (`baseUrl`, `json: false`, and proxy tunneling), and a broken lifecycle script skipping sibling scripts in the same stage.
