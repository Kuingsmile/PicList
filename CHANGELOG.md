## :tada: 3.7.1 (2026-12-14)

### :bug: Bug Fixes

* fix config issue of lsky ([527ba6f](https://github.com/Kuingsmile/piclist/commit/527ba6f)), closes [#612](https://github.com/Kuingsmile/piclist/issues/612)

### :pencil: Documentation

* update docs ([1d67755](https://github.com/Kuingsmile/piclist/commit/1d67755))

### :package: Chore

* update winget files ([6f362cf](https://github.com/Kuingsmile/piclist/commit/6f362cf))
# :tada: 3.7.0 (2026-12-08)

### :sparkles: Features

* add a tag system for the gallery ([b716c17](https://github.com/Kuingsmile/piclist/commit/b716c17))
* add bucket text editing, image preview rotation and watermark preset controls ([5f4323a](https://github.com/Kuingsmile/piclist/commit/5f4323a))
* add UI scaling, improve keyboard navigation and localize bucket details ([32147bc](https://github.com/Kuingsmile/piclist/commit/32147bc))
* bredcrumbs now start at configured baseDir in bucket page ([4d97345](https://github.com/Kuingsmile/piclist/commit/4d97345))
* browser image can be parsed when drag and drop ([6de47c5](https://github.com/Kuingsmile/piclist/commit/6de47c5))
* improve performance of file preview of sftp ([0d740f3](https://github.com/Kuingsmile/piclist/commit/0d740f3))
* optimize  performance of clipboard/gallery/manage page ([1edcba1](https://github.com/Kuingsmile/piclist/commit/1edcba1))
* optimize compatibility with autoback plugin ([a844593](https://github.com/Kuingsmile/piclist/commit/a844593)), closes [#605](https://github.com/Kuingsmile/piclist/issues/605)
* optimize plguin update handling ([1f19451](https://github.com/Kuingsmile/piclist/commit/1f19451))
* optimize reverse check logic and presign thumbnail show ([aa80fb5](https://github.com/Kuingsmile/piclist/commit/aa80fb5))
* optimize server port retry ([612e0c4](https://github.com/Kuingsmile/piclist/commit/612e0c4))
* optimize the file info page of manage bucket page ([3b3b820](https://github.com/Kuingsmile/piclist/commit/3b3b820))
* optimize theme and ui ([18c9c21](https://github.com/Kuingsmile/piclist/commit/18c9c21))
* optimize UI of picbed switcher and upload page ([109053a](https://github.com/Kuingsmile/piclist/commit/109053a))
* optimize url filename get ([6a11fbd](https://github.com/Kuingsmile/piclist/commit/6a11fbd))
* remove bundled scripts which will never be used actually ([3e6f3a0](https://github.com/Kuingsmile/piclist/commit/3e6f3a0))
* remove clear all task in bucket page for safety reason ([82253bf](https://github.com/Kuingsmile/piclist/commit/82253bf))
* restore buildin file server ([43de4a4](https://github.com/Kuingsmile/piclist/commit/43de4a4)), closes [#600](https://github.com/Kuingsmile/piclist/issues/600)
* support bucket download retries, staged uploads and single-file renames ([3acb3e8](https://github.com/Kuingsmile/piclist/commit/3acb3e8))
* support cancelable bucket downloads and reuse account clients ([481f5e3](https://github.com/Kuingsmile/piclist/commit/481f5e3))
* support watermark preset/text placeholder and random watermark ([ad15e83](https://github.com/Kuingsmile/piclist/commit/ad15e83)), closes [#524](https://github.com/Kuingsmile/piclist/issues/524)
* upgrade gallery sync bundles to v2 ([5c69e4a](https://github.com/Kuingsmile/piclist/commit/5c69e4a))
* windows now downloads the full installer directly in one pass ([9f302d0](https://github.com/Kuingsmile/piclist/commit/9f302d0))

### :bug: Bug Fixes

* accepts duplicate profile names that core rejects at upload ([f7dc963](https://github.com/Kuingsmile/piclist/commit/f7dc963))
* account name contains dots may breaks manage page ([ea7c7a4](https://github.com/Kuingsmile/piclist/commit/ea7c7a4))
* advanced-rename preview shows the wrong folder-only name ([ba8eb35](https://github.com/Kuingsmile/piclist/commit/ba8eb35))
* copy API generates an unusable endpoint after port fallback or on IPv6 ([3c10eda](https://github.com/Kuingsmile/piclist/commit/3c10eda))
* desktop deletes readable configuration files at startup if contains comments ([c062604](https://github.com/Kuingsmile/piclist/commit/c062604))
* disabling folder preservation still creates subdirectories on four providers ([fdfb80f](https://github.com/Kuingsmile/piclist/commit/fdfb80f))
* ensure temporary files are cleared and listeners removed on quit ([dd4fad3](https://github.com/Kuingsmile/piclist/commit/dd4fad3))
* fix github auto import issue and optimize sha getting ([63d05ae](https://github.com/Kuingsmile/piclist/commit/63d05ae))
* fix pre-sign url issue in bucket page ([412b71c](https://github.com/Kuingsmile/piclist/commit/412b71c))
* fix S3 folder can block its own download ([e4f506d](https://github.com/Kuingsmile/piclist/commit/e4f506d))
* fix sync issue for gitee and webdav ([9d9107d](https://github.com/Kuingsmile/piclist/commit/9d9107d))
* fix unexpected scroll on manage login page ([2de8ccb](https://github.com/Kuingsmile/piclist/commit/2de8ccb))
* fix WebDAV digest authentication and report failed retries ([9428913](https://github.com/Kuingsmile/piclist/commit/9428913))
* for alist, improve token retrieval logic ([e696c3f](https://github.com/Kuingsmile/piclist/commit/e696c3f))
* fresh Traditional Chinese installation uses two language variants ([2040de9](https://github.com/Kuingsmile/piclist/commit/2040de9))
* gallery cloud deletion can target the wrong S3 key ([b4fd713](https://github.com/Kuingsmile/piclist/commit/b4fd713))
* gallery Copy URL double-encodes links already fixed by core ([9b3d565](https://github.com/Kuingsmile/piclist/commit/9b3d565))
* gallery triggers redundant queries on mount and reactivation ([3a1e3ea](https://github.com/Kuingsmile/piclist/commit/3a1e3ea))
* gitHub settings restore reports success after writing an invalid configuration ([ddcdfd4](https://github.com/Kuingsmile/piclist/commit/ddcdfd4))
* gitHub Storage Manager can write to the wrong repository ([36d6fec](https://github.com/Kuingsmile/piclist/commit/36d6fec))
* harden local file serving and gallery sync and centralize clipboard watching ([0eee08c](https://github.com/Kuingsmile/piclist/commit/0eee08c))
* huawei obs deletion fails on  special filenames or paths ([0c2c93a](https://github.com/Kuingsmile/piclist/commit/0c2c93a))
* list bucket name when token have no permission for listbuckets ([bf60886](https://github.com/Kuingsmile/piclist/commit/bf60886))
* multipart uploads corrupt correctly decoded accented filenames ([0acfd72](https://github.com/Kuingsmile/piclist/commit/0acfd72))
* network error can strand an entire private GitHub download batch ([f15efa6](https://github.com/Kuingsmile/piclist/commit/f15efa6))
* npm registry request times out misclassified as user abort ([5f47785](https://github.com/Kuingsmile/piclist/commit/5f47785))
* optimze gallery preview ([4c9e876](https://github.com/Kuingsmile/piclist/commit/4c9e876))
* preserve PicBed visibility and serialize image processing saves ([0ec1e0b](https://github.com/Kuingsmile/piclist/commit/0ec1e0b))
* preserve settings and prevent stale IPC updates ([7598e88](https://github.com/Kuingsmile/piclist/commit/7598e88))
* prevent unsafe storage operations and recover interrupted uploads ([ca77fa3](https://github.com/Kuingsmile/piclist/commit/ca77fa3))
* refactor codes of several pages ([ad81e73](https://github.com/Kuingsmile/piclist/commit/ad81e73))
* s3 displays folder markers as phantom unnamed files in manage page ([1fd6230](https://github.com/Kuingsmile/piclist/commit/1fd6230))
* s3 region lookup failure hides every later bucket ([29ecf80](https://github.com/Kuingsmile/piclist/commit/29ecf80))
* saving empty upload server host resets server config ([e37080f](https://github.com/Kuingsmile/piclist/commit/e37080f))
* source cleanup removes the completed Local upload ([0924d9f](https://github.com/Kuingsmile/piclist/commit/0924d9f))
* split UTF-8 character makes the desktop server lose an existing file ([76f887c](https://github.com/Kuingsmile/piclist/commit/76f887c))
* storage Manager changes literal dollars in renamed files ([ffa303e](https://github.com/Kuingsmile/piclist/commit/ffa303e))
* storage Manager public links truncate object keys containing # ([f3ee01b](https://github.com/Kuingsmile/piclist/commit/f3ee01b))
* storage Manager sends a truncated GitHub upload path ([8aebbef](https://github.com/Kuingsmile/piclist/commit/8aebbef))
* tencent cos failed to create non-private bucket ([7e73203](https://github.com/Kuingsmile/piclist/commit/7e73203))
* tencent COS ignores the concurrent download limit ([bfef756](https://github.com/Kuingsmile/piclist/commit/bfef756))
* unhandled rejection in custom domain freezes bucket page ([be5e0f6](https://github.com/Kuingsmile/piclist/commit/be5e0f6))
* upyun bulk rename issues ([ba4e250](https://github.com/Kuingsmile/piclist/commit/ba4e250))
* upyun pagination loops if x-upyun-list-iter is missing ([e9be1a7](https://github.com/Kuingsmile/piclist/commit/e9be1a7))

### :pencil: Documentation

* prepare changelog for 3.7.0 ([229d470](https://github.com/Kuingsmile/piclist/commit/229d470))
* prepare changelog for 3.7.0 ([48096b1](https://github.com/Kuingsmile/piclist/commit/48096b1))
* update changelog for 3.6.2 ([d6dde5f](https://github.com/Kuingsmile/piclist/commit/d6dde5f))

### :zap: Performance Improvements

* improve task scheduler performance about 51x faster ([8d475ca](https://github.com/Kuingsmile/piclist/commit/8d475ca))
* load gallery rows on demand and cache bucket thumbnails ([6a73e58](https://github.com/Kuingsmile/piclist/commit/6a73e58))
* move gallery filtering and sorting to a reusable worker ([8e59c19](https://github.com/Kuingsmile/piclist/commit/8e59c19))

### :package: Chore

* enhance build validation for pull requests and improve upload readiness checks ([e1f94f3](https://github.com/Kuingsmile/piclist/commit/e1f94f3))
* optimize 7za handling during building ([760feaf](https://github.com/Kuingsmile/piclist/commit/760feaf))
* remove a workflow file ([767cd46](https://github.com/Kuingsmile/piclist/commit/767cd46))
* remove redundant dependencies and pin patched versions ([2c42246](https://github.com/Kuingsmile/piclist/commit/2c42246))
* update  docs and ci ([74fcbe0](https://github.com/Kuingsmile/piclist/commit/74fcbe0))
* update actions ([97e5b92](https://github.com/Kuingsmile/piclist/commit/97e5b92))
* update winget files ([891f14b](https://github.com/Kuingsmile/piclist/commit/891f14b))

### BREAKING CHANGES

* After a gallery is saved in v2 format, every device syncing it needs a PicList version that supports
v2.
## :tada: 3.6.1 (2026-10-14)

### :sparkles: Features

* add button find newest file in pagination of bucket page kuingsmile/piclist[#597](https://github.com/Kuingsmile/piclist/issues/597) ([349b6cc](https://github.com/Kuingsmile/piclist/commit/349b6cc))
* polish the pagination ui ([65c0bad](https://github.com/Kuingsmile/piclist/commit/65c0bad))

### :package: Chore

* update winget file ([500b64c](https://github.com/Kuingsmile/piclist/commit/500b64c))
# :tada: 3.6.0 (2026-10-10)

### :sparkles: Features

* a completely new about page and toolbox page ([177b3ce](https://github.com/Kuingsmile/piclist/commit/177b3ce))
* a new bucket page in manage is designed ([777e51b](https://github.com/Kuingsmile/piclist/commit/777e51b))
* add a custom v-tooltip to replace raw title attr ([9c3a4d6](https://github.com/Kuingsmile/piclist/commit/9c3a4d6))
* add new acl option(auto) to s3 ([57d8c6a](https://github.com/Kuingsmile/piclist/commit/57d8c6a))
* add weekly downloads display and sorting options for plugin discovery ([1314aec](https://github.com/Kuingsmile/piclist/commit/1314aec))
* change default sidebar width to 180px ([a5dec6b](https://github.com/Kuingsmile/piclist/commit/a5dec6b))
* compare portable-update versions correctly and stream downloads ([fd771eb](https://github.com/Kuingsmile/piclist/commit/fd771eb))
* keep deatils always open in image processing page ([b789aa4](https://github.com/Kuingsmile/piclist/commit/b789aa4))
* new about page ([603fdd3](https://github.com/Kuingsmile/piclist/commit/603fdd3))
* new navigation page and qr code page ([bf085ad](https://github.com/Kuingsmile/piclist/commit/bf085ad))
* new plugin and script page UI ([0c6c140](https://github.com/Kuingsmile/piclist/commit/0c6c140))
* new task upload page ([461d518](https://github.com/Kuingsmile/piclist/commit/461d518))
* non-image file will use extension icon for preview in gallery ([8f7ad5d](https://github.com/Kuingsmile/piclist/commit/8f7ad5d))
* optimize and refactor lifecycle ([c52c649](https://github.com/Kuingsmile/piclist/commit/c52c649))
* optimize config sync ui and logic ([1968105](https://github.com/Kuingsmile/piclist/commit/1968105))
* optimize file info dialog in bucket page ([ed3d8c8](https://github.com/Kuingsmile/piclist/commit/ed3d8c8))
* optimize gallery sync snapshot manage ([3eabaa2](https://github.com/Kuingsmile/piclist/commit/3eabaa2))
* optimize image process setting page UI and UX ([4269958](https://github.com/Kuingsmile/piclist/commit/4269958))
* optimize performance of clipboard polling ([a3e2677](https://github.com/Kuingsmile/piclist/commit/a3e2677))
* optimize picbed switcher ui and ux ([e380152](https://github.com/Kuingsmile/piclist/commit/e380152))
* optimize short key system and allow custom short key action ([0230e77](https://github.com/Kuingsmile/piclist/commit/0230e77))
* optimize sync platform configure modal ([4d147cd](https://github.com/Kuingsmile/piclist/commit/4d147cd))
* optimize the click event in gallery page ([1d33202](https://github.com/Kuingsmile/piclist/commit/1d33202))
* optimize the mini page ([4eae4b0](https://github.com/Kuingsmile/piclist/commit/4eae4b0))
* optimize the pagination and loading toast in bucket page ([49b05c3](https://github.com/Kuingsmile/piclist/commit/49b05c3))
* optimize the picbed switch menu in upload page ([c16f7da](https://github.com/Kuingsmile/piclist/commit/c16f7da))
* optimize the ui of config form editor page ([dce73c8](https://github.com/Kuingsmile/piclist/commit/dce73c8))
* optimize UI of image process ([1b09117](https://github.com/Kuingsmile/piclist/commit/1b09117))
* optimize upload progress in mini window and upload page ([02ba642](https://github.com/Kuingsmile/piclist/commit/02ba642))
* persist task state atomically and recover interrupted jobs truthfully ([39b1d40](https://github.com/Kuingsmile/piclist/commit/39b1d40))
* polish image process setting page ([3ce2e53](https://github.com/Kuingsmile/piclist/commit/3ce2e53))
* polish the manage login page ([31aa030](https://github.com/Kuingsmile/piclist/commit/31aa030))
* polish the setting page ([37527e7](https://github.com/Kuingsmile/piclist/commit/37527e7))
* polish the task upload page ([36eb8f6](https://github.com/Kuingsmile/piclist/commit/36eb8f6))
* preview bulk changes and recover partial failures ([5637619](https://github.com/Kuingsmile/piclist/commit/5637619))
* redesign the batch edit modal of gallery page ([c714b02](https://github.com/Kuingsmile/piclist/commit/c714b02))
* redesign the image process setting page ([49753e5](https://github.com/Kuingsmile/piclist/commit/49753e5))
* redesign the image process setting page ([337da4f](https://github.com/Kuingsmile/piclist/commit/337da4f))
* redesign the manage login and config edit page ([29ab0fb](https://github.com/Kuingsmile/piclist/commit/29ab0fb))
* redesign the rename dialog ([ea7e883](https://github.com/Kuingsmile/piclist/commit/ea7e883))
* remove .bak file usage ([5e42163](https://github.com/Kuingsmile/piclist/commit/5e42163))
* remove remote notice system ([116cabc](https://github.com/Kuingsmile/piclist/commit/116cabc))
* rewrite a new gallery page ([490ba3e](https://github.com/Kuingsmile/piclist/commit/490ba3e))
* support preview svg file in gallery ([58aad3f](https://github.com/Kuingsmile/piclist/commit/58aad3f))
* tray window now support show in windows system ([cae5e27](https://github.com/Kuingsmile/piclist/commit/cae5e27))
* unify upload finalization before deleting local source files ([4658535](https://github.com/Kuingsmile/piclist/commit/4658535))
* update clipboard script ([20ec807](https://github.com/Kuingsmile/piclist/commit/20ec807))
* update piclist/store and optimize related api ([289743a](https://github.com/Kuingsmile/piclist/commit/289743a))
* url upload will not silently failed now ([f7ded6e](https://github.com/Kuingsmile/piclist/commit/f7ded6e))
* use the singleselect component for all places ([8cd3e42](https://github.com/Kuingsmile/piclist/commit/8cd3e42))
* various improvements and error handling across multiple modules ([f7c413c](https://github.com/Kuingsmile/piclist/commit/f7c413c))
* **manage:** bound concurrent uploads across provider adapters ([9a486fa](https://github.com/Kuingsmile/piclist/commit/9a486fa))
* **manage:** contain download destinations and preserve existing files on failure ([26060c5](https://github.com/Kuingsmile/piclist/commit/26060c5))
* **manage:** inspect per-object results for batch deletion ([a29ab3e](https://github.com/Kuingsmile/piclist/commit/a29ab3e))
* **manage:** local and SFTP listings portable, cancellable and nonblocking ([f54b0d3](https://github.com/Kuingsmile/piclist/commit/f54b0d3))
* **manage:** scope file-list cancellation and responses to one request ([d959972](https://github.com/Kuingsmile/piclist/commit/d959972))
* **manage:** support per-storage links and object paths ([#516](https://github.com/Kuingsmile/piclist/issues/516)) ([#587](https://github.com/Kuingsmile/piclist/issues/587)) ([ba17b9d](https://github.com/Kuingsmile/piclist/commit/ba17b9d))
* **plugin:** added bundled npm for plugin ([0308745](https://github.com/Kuingsmile/piclist/commit/0308745))
* **rpc:** return structured RPC errors and acknowledge persistent writes ([5c985da](https://github.com/Kuingsmile/piclist/commit/5c985da))
* **ssh:** optimize sshclient implemention ([19a927b](https://github.com/Kuingsmile/piclist/commit/19a927b))
* **sync:** make gallery sync transactional and honor failure results ([ec15a53](https://github.com/Kuingsmile/piclist/commit/ec15a53))
* **sync:** optimize gallery sync page UI and logic ([ccf96ca](https://github.com/Kuingsmile/piclist/commit/ccf96ca))
* **ui:** optimize list view of gallery and bucket page ([5e1a73d](https://github.com/Kuingsmile/piclist/commit/5e1a73d))

### :bug: Bug Fixes

* aList deletion uses Windows separators ([61948c2](https://github.com/Kuingsmile/piclist/commit/61948c2))
* already signed OSS URLs are double-encoded ([ae63794](https://github.com/Kuingsmile/piclist/commit/ae63794))
* cloud deletion can fail after the API has reported success ([1f7a012](https://github.com/Kuingsmile/piclist/commit/1f7a012))
* completed download history blocks later downloads of the same object ([79fc547](https://github.com/Kuingsmile/piclist/commit/79fc547))
* confirmation styling bypasses theme tokens ([6fa5817](https://github.com/Kuingsmile/piclist/commit/6fa5817))
* default Local folder downloads fail on Windows ([218dcb8](https://github.com/Kuingsmile/piclist/commit/218dcb8))
* digest authentication rejects supported stronger challenges ([567a23c](https://github.com/Kuingsmile/piclist/commit/567a23c))
* dropped-directory read error can stall completion permanently ([774ba0a](https://github.com/Kuingsmile/piclist/commit/774ba0a))
* editing an account silently erases saved per-bucket settings ([efd8ee2](https://github.com/Kuingsmile/piclist/commit/efd8ee2))
* empty script names become .js before validation ([0b32740](https://github.com/Kuingsmile/piclist/commit/0b32740))
* enhance custom mini icon handling in settings and logo initialization ([fead94d](https://github.com/Kuingsmile/piclist/commit/fead94d))
* failed gallery deletions still execute removal scripts ([3a391c7](https://github.com/Kuingsmile/piclist/commit/3a391c7))
* fix imgur image preview 403 issue ([085e59b](https://github.com/Kuingsmile/piclist/commit/085e59b))
* fix package issue ([1888484](https://github.com/Kuingsmile/piclist/commit/1888484))
* fix s3 preiview issue in manage page ([4822f88](https://github.com/Kuingsmile/piclist/commit/4822f88))
* fix separate secondpicbedmode error ([6ec7f0e](https://github.com/Kuingsmile/piclist/commit/6ec7f0e))
* fix sftp image preview and support drag in login page ([7c7b2ed](https://github.com/Kuingsmile/piclist/commit/7c7b2ed))
* fix sftp url generation bug in manage page ([c3150a4](https://github.com/Kuingsmile/piclist/commit/c3150a4))
* gallery URL macro replacement duplicates filename extensions ([d22b8f7](https://github.com/Kuingsmile/piclist/commit/d22b8f7))
* gitea updates can use a SHA from the wrong branch ([df4a62a](https://github.com/Kuingsmile/piclist/commit/df4a62a))
* import css dialog ignore the option ([3632b2b](https://github.com/Kuingsmile/piclist/commit/3632b2b))
* linux clipboard paths are unquoted ([1b60d21](https://github.com/Kuingsmile/piclist/commit/1b60d21))
* offline update checks feed an error message into semver comparison ([b6d4b26](https://github.com/Kuingsmile/piclist/commit/b6d4b26))
* open-directory IPC reads the path as the store-relative flag ([ba6811e](https://github.com/Kuingsmile/piclist/commit/ba6811e))
* ordinary uploads into manager folders create doubled-separator keys ([1ca26ca](https://github.com/Kuingsmile/piclist/commit/1ca26ca))
* overlapping confirmations leave earlier promises unresolved ([26af346](https://github.com/Kuingsmile/piclist/commit/26af346))
* plugin manifest filename is incorrect ([fa90b65](https://github.com/Kuingsmile/piclist/commit/fa90b65))
* plugin search responses can overwrite newer input or the installed list ([a7ad9fe](https://github.com/Kuingsmile/piclist/commit/a7ad9fe))
* plugin settings read from different paths than they save ([3f86ca3](https://github.com/Kuingsmile/piclist/commit/3f86ca3))
* proxy normalization removes username/password authentication ([a11a14e](https://github.com/Kuingsmile/piclist/commit/a11a14e))
* remove csp setting ([6699f7f](https://github.com/Kuingsmile/piclist/commit/6699f7f))
* remove svg from output formats which is not supported by sharp ([7a80908](https://github.com/Kuingsmile/piclist/commit/7a80908))
* remove unused i18n fields ([2a0bf6a](https://github.com/Kuingsmile/piclist/commit/2a0bf6a))
* remove web server, fix file server security issue ([8036b9a](https://github.com/Kuingsmile/piclist/commit/8036b9a))
* settings update fallback fails across Electron's context bridge ([4917747](https://github.com/Kuingsmile/piclist/commit/4917747))
* sftp management constructs malformed public URLs ([228ca5b](https://github.com/Kuingsmile/piclist/commit/228ca5b))
* single-file rename treats the existing filename as unescaped regex ([0e335e6](https://github.com/Kuingsmile/piclist/commit/0e335e6))
* upload to the wrong folder in bucket page ([4178d54](https://github.com/Kuingsmile/piclist/commit/4178d54))
* upyun downloads omit the configured anti-leech signature ([ff8a884](https://github.com/Kuingsmile/piclist/commit/ff8a884))
* url imports can upload into a newly selected destination ([8866316](https://github.com/Kuingsmile/piclist/commit/8866316))
* webDAV Digest downloads authenticate the wrong URI ([085268b](https://github.com/Kuingsmile/piclist/commit/085268b))
* **clipboard:** clipboard monitoring skips the first new screenshot ([2dab3f6](https://github.com/Kuingsmile/piclist/commit/2dab3f6))
* **config:** deleting an inactive provider's default profile activates it ([bd45643](https://github.com/Kuingsmile/piclist/commit/bd45643))
* **config:** synchronize selected uploader configurations on edits and resets ([a202bd0](https://github.com/Kuingsmile/piclist/commit/a202bd0))
* **config:** uploader form validation and reset do not follow the field schema ([41797a2](https://github.com/Kuingsmile/piclist/commit/41797a2))
* **gallery:** preserve clipboard on link formatting failures ([#565](https://github.com/Kuingsmile/piclist/issues/565)) ([#585](https://github.com/Kuingsmile/piclist/issues/585)) ([ce415f8](https://github.com/Kuingsmile/piclist/commit/ce415f8))
* **github:** private GitHub folder deletion loses authentication ([c4bbd28](https://github.com/Kuingsmile/piclist/commit/c4bbd28))
* **i18n:** some translated UI remains stale or uses the wrong initial Chinese locale ([5d07231](https://github.com/Kuingsmile/piclist/commit/5d07231))
* **linux:** linux AppImage auto-start uses a temporary mount path ([a8d8763](https://github.com/Kuingsmile/piclist/commit/a8d8763))
* **macos:** restore close and minimize menu shortcuts ([#564](https://github.com/Kuingsmile/piclist/issues/564)) ([#582](https://github.com/Kuingsmile/piclist/issues/582)) ([e72dc38](https://github.com/Kuingsmile/piclist/commit/e72dc38))
* **manage:** auto-import overwrites existing manager configuration on a fresh visit ([3e5eefe](https://github.com/Kuingsmile/piclist/commit/3e5eefe))
* **manage:** bulk pre-signed URL copy silently copies unsigned links ([520f224](https://github.com/Kuingsmile/piclist/commit/520f224))
* **manage:** clearing the cache breaks subsequent cached file-list loading ([827eda9](https://github.com/Kuingsmile/piclist/commit/827eda9))
* **manage:** correlate upload requests, progress and rename dialogs ([b0d619f](https://github.com/Kuingsmile/piclist/commit/b0d619f))
* **manage:** disabled thumbnails still perform IO; ([d6d95c8](https://github.com/Kuingsmile/piclist/commit/d6d95c8))
* **manage:** dogecloud recursive listing skips temporary S3 credentials ([1c85dd1](https://github.com/Kuingsmile/piclist/commit/1c85dd1))
* **manage:** dogeCloud temporary credentials by account ([85bfb88](https://github.com/Kuingsmile/piclist/commit/85bfb88))
* **manage:** download failures permanently occupy concurrency slots ([8e3ceaf](https://github.com/Kuingsmile/piclist/commit/8e3ceaf))
* **manage:** every manager upload synchronously reads entire input files before upload ([d71360f](https://github.com/Kuingsmile/piclist/commit/d71360f))
* **manage:** filtered single rename can rename another remote object ([aed4e69](https://github.com/Kuingsmile/piclist/commit/aed4e69))
* **manage:** full previews bypass provider authentication used by thumbnails ([d1def00](https://github.com/Kuingsmile/piclist/commit/d1def00))
* **manage:** honor AWS bucket-region creation rules ([1282467](https://github.com/Kuingsmile/piclist/commit/1282467))
* **manage:** imported Qiniu and Imgur configurations do not match consumer schemas ([e9a0a28](https://github.com/Kuingsmile/piclist/commit/e9a0a28))
* **manage:** manager configuration Reset leaves existing values unchanged ([18573a1](https://github.com/Kuingsmile/piclist/commit/18573a1))
* **manage:** manager configuration Save always accepts validation failures ([27383bd](https://github.com/Kuingsmile/piclist/commit/27383bd))
* **manage:** manager listing exceptions never send terminal UI updates ([25c5f38](https://github.com/Kuingsmile/piclist/commit/25c5f38))
* **manage:** new-bucket fields ignore validation and some defaults ([cf96923](https://github.com/Kuingsmile/piclist/commit/cf96923))
* **manage:** pause/resume starts a second queue worker; cancellation state is overwritten ([fd77b85](https://github.com/Kuingsmile/piclist/commit/fd77b85))
* **manage:** preserve legitimate zero-byte objects in listings ([788af84](https://github.com/Kuingsmile/piclist/commit/788af84))
* **manage:** rename corrupts names containing multiple dots or no extension ([d61847c](https://github.com/Kuingsmile/piclist/commit/d61847c))
* **manage:** return the real upload promise and validate provider success ([8ecd178](https://github.com/Kuingsmile/piclist/commit/8ecd178))
* **manage:** s.ee/smms pagination stops at the first page ([76fe8dd](https://github.com/Kuingsmile/piclist/commit/76fe8dd))
* **manage:** same-basename URL imports repeat the last image ([0c208b8](https://github.com/Kuingsmile/piclist/commit/0c208b8))
* **manage:** saving a manager custom HTTPS domain downgrades it to HTTP ([82c83ec](https://github.com/Kuingsmile/piclist/commit/82c83ec))
* **manage:** send incremental listing pages instead of growing full snapshots ([b88561b](https://github.com/Kuingsmile/piclist/commit/b88561b))
* **manage:** sftp folder download omits nested files ([63113bd](https://github.com/Kuingsmile/piclist/commit/63113bd))
* **manage:** upyun recursive enumeration loses the current parent ([91011f4](https://github.com/Kuingsmile/piclist/commit/91011f4))
* **plugin:** missing optional plugin author hides all installed plugins ([d5e2c1e](https://github.com/Kuingsmile/piclist/commit/d5e2c1e))
* **plugin:** transformer settings are looked up using uploaderName ([29acc6c](https://github.com/Kuingsmile/piclist/commit/29acc6c))
* **qiniu:** recognize extensionless images by MIME type ([#556](https://github.com/Kuingsmile/piclist/issues/556)) ([#583](https://github.com/Kuingsmile/piclist/issues/583)) ([797fdcc](https://github.com/Kuingsmile/piclist/commit/797fdcc))
* **rename:** submit the edited filename once on Enter ([#546](https://github.com/Kuingsmile/piclist/issues/546)) ([#581](https://github.com/Kuingsmile/piclist/issues/581)) ([e9d6540](https://github.com/Kuingsmile/piclist/commit/e9d6540))
* **renderer:** remote Markdown preview executes HTML in the privileged app renderer ([f4de32e](https://github.com/Kuingsmile/piclist/commit/f4de32e))
* **s3:** persist manager region and custom domain settings ([#561](https://github.com/Kuingsmile/piclist/issues/561)) ([#589](https://github.com/Kuingsmile/piclist/issues/589)) ([ec54fe3](https://github.com/Kuingsmile/piclist/commit/ec54fe3))
* **s3:** preserve signed URLs in downloads and image previews ([31253f7](https://github.com/Kuingsmile/piclist/commit/31253f7))
* **server:** authenticate uploads before parsing request bodies ([30af28f](https://github.com/Kuingsmile/piclist/commit/30af28f))
* **server:** bound port retries and serialize lifecycle operations ([#568](https://github.com/Kuingsmile/piclist/issues/568)) ([#586](https://github.com/Kuingsmile/piclist/issues/586)) ([ce8bf3d](https://github.com/Kuingsmile/piclist/commit/ce8bf3d))
* **server:** explain invalid delete requests and log failures ([#557](https://github.com/Kuingsmile/piclist/issues/557)) ([#588](https://github.com/Kuingsmile/piclist/issues/588)) ([7166a47](https://github.com/Kuingsmile/piclist/commit/7166a47))
* **server:** isolate multipart files and clean every request ([994d3b3](https://github.com/Kuingsmile/piclist/commit/994d3b3))
* **sftp:** isolate connections and close failed operations ([b7c7835](https://github.com/Kuingsmile/piclist/commit/b7c7835))
* **sftp:** quote remote paths and permission arguments ([192987e](https://github.com/Kuingsmile/piclist/commit/192987e))
* **sync:** upload primary snapshots when backups are absent ([#552](https://github.com/Kuingsmile/piclist/issues/552)) ([#584](https://github.com/Kuingsmile/piclist/issues/584)) ([5fef4e0](https://github.com/Kuingsmile/piclist/commit/5fef4e0))
* **tcyun:** cos batch upload resubmits earlier files ([b9e2e93](https://github.com/Kuingsmile/piclist/commit/b9e2e93))
* **ui:** onboarding theme step points at an element that does not exist ([d436c43](https://github.com/Kuingsmile/piclist/commit/d436c43))
* **ui:** sorting the gallery clears the selection it is supposed to sort ([c31121c](https://github.com/Kuingsmile/piclist/commit/c31121c))
* **ui:** virtual grid geometry and imperative scrolling disagree with the DOM ([919eebd](https://github.com/Kuingsmile/piclist/commit/919eebd))
* **ui:** watchers, timers, and listeners survive page lifecycles ([a1a4460](https://github.com/Kuingsmile/piclist/commit/a1a4460))
* **upload:** delete original files using upload input indexes ([38fa9fc](https://github.com/Kuingsmile/piclist/commit/38fa9fc))
* **upload:** pass uploader choices as per-upload options ([2b47bfa](https://github.com/Kuingsmile/piclist/commit/2b47bfa))
* **upload:** round displayed progress percentages ([#559](https://github.com/Kuingsmile/piclist/issues/559)) ([#580](https://github.com/Kuingsmile/piclist/issues/580)) ([6c65fd5](https://github.com/Kuingsmile/piclist/commit/6c65fd5))
* **upload:** save gallery metadata from each upload context ([c391c80](https://github.com/Kuingsmile/piclist/commit/c391c80))
* **upload:** validate URLs and reject incomplete HTTP batches ([b4c6c7b](https://github.com/Kuingsmile/piclist/commit/b4c6c7b))
* **window:** reopening or querying the mini window can throw error until restart ([35d93f8](https://github.com/Kuingsmile/piclist/commit/35d93f8))

### :package: Chore

* add watch for dev mode ([5a47a1c](https://github.com/Kuingsmile/piclist/commit/5a47a1c))
* every single-platform release dispatch fails during YAML inspection ([901ad33](https://github.com/Kuingsmile/piclist/commit/901ad33))
* fix desktop build orchestration repeats expensive work ([e656199](https://github.com/Kuingsmile/piclist/commit/e656199))
* fix mixed Windows targets contaminate the installer with portable mode ([b49ab1d](https://github.com/Kuingsmile/piclist/commit/b49ab1d))
* fix workflow issue ([7362053](https://github.com/Kuingsmile/piclist/commit/7362053))
* generated release links use wrong tags and inconsistent filenames ([1f24849](https://github.com/Kuingsmile/piclist/commit/1f24849))
* new nsis configure for windows installer ([89e07cc](https://github.com/Kuingsmile/piclist/commit/89e07cc))
* optimize winget script ([1cf12e4](https://github.com/Kuingsmile/piclist/commit/1cf12e4))
* packaging hook returns before locale pruning completes ([55a3f61](https://github.com/Kuingsmile/piclist/commit/55a3f61))
* release metadata can be published after binary uploads fail ([e332fdc](https://github.com/Kuingsmile/piclist/commit/e332fdc))
* remove test scripts ([4ec73f8](https://github.com/Kuingsmile/piclist/commit/4ec73f8))
* update eslint,prettier,node-bump-version config ([ec57603](https://github.com/Kuingsmile/piclist/commit/ec57603))
* update renovate config ([4412c29](https://github.com/Kuingsmile/piclist/commit/4412c29))
* update ts config and stylint config ([fea2a66](https://github.com/Kuingsmile/piclist/commit/fea2a66))
* **custom:** update vscode setting ([6a3ff73](https://github.com/Kuingsmile/piclist/commit/6a3ff73))
* **custom:** update winget files ([3a26cc8](https://github.com/Kuingsmile/piclist/commit/3a26cc8))
* **linux:** update linux package ci ([e08e48e](https://github.com/Kuingsmile/piclist/commit/e08e48e))

### :zap: Performance Improvements

* gallery bulk changes repeatedly process the entire gallery ([d6df339](https://github.com/Kuingsmile/piclist/commit/d6df339))
* reduce memory usage for gallery and bucket page ([f92d169](https://github.com/Kuingsmile/piclist/commit/f92d169))
* speed up  startup ([d1cec96](https://github.com/Kuingsmile/piclist/commit/d1cec96))
* speed up the loading time for first window showing ([895cbca](https://github.com/Kuingsmile/piclist/commit/895cbca))
* synchronization snapshots have no retention policy ([5870994](https://github.com/Kuingsmile/piclist/commit/5870994))
* **config:** batch related uploader selection writes ([8baac6b](https://github.com/Kuingsmile/piclist/commit/8baac6b))
* **ui:** every window eagerly imports all pages and heavyweight editor/media dependencies ([a81460b](https://github.com/Kuingsmile/piclist/commit/a81460b))

### :pencil: Documentation

* update docs ([2d78cb9](https://github.com/Kuingsmile/piclist/commit/2d78cb9))
##  (2026-06-14)

* :arrow_up: Upgrade(custom): upgrade deps 1eca4d7
* :arrow_up: Upgrade(custom): upgrade deps, remove deprecated deps 3ce5811
* :bug: Fix(custom): fix several ui issue 9acab0d
* :bug: Fix(custom): remove vue devtools install 9a39023, closes #529
* :hammer: Refactor(custom): change i18n field c7f027e
* :hammer: Refactor(custom): remove debug log 8d7f77b
* :hammer: Refactor(custom): remove unintended logs c35a32d
* :package: Chore(custom): change vite dev setting cda1372
* :package: Chore(custom): update vscode setting 6bbc08f
* :package: Chore(custom): update winget file 65ec8ef
* :pencil: Docs(custom): prepare for 3.5.0 ecd59c6
* :pencil: Docs(custom): update 3.5.0 changelog db2b21f
* :sparkles: Feature(custom): add support for ULID in advanced rename 13f4c49
* :sparkles: Feature(custom): add thumbnail suffix functionality and related settings 74cf3ea, closes #539
* :sparkles: Feature(custom): support jxl image preview in gallery 26d9c49, closes #531
* :sparkles: Feature(custom): support upload absolute file path text in clipboard d3458e6, closes #538
* Fix typora macos (#542) a7d07a9, closes #542



##  (2026-05-09)

* :arrow_up: Upgrade(custom): upgrade deps and devdeps a25b3c6
* :arrow_up: Upgrade(custom): upgrade deps and fix lint error ae2fa03
* :arrow_up: Upgrade(custom): upgrade uuid package for security issue ecf4a01
* :arrow_up: Upgrade(custom): upgrade vue-router/dpdm to latest version 93e07c9
* :bug: Fix(custom): fix codemirror version bug 39eda83
* :bug: Fix(custom): fix extra-vue.d.ts file name 30f2b42
* :bug: Fix(custom): fix i18n issue in cloud page a038969
* :bug: Fix(custom): fix i18n issue in setting page 14dfd57
* :bug: Fix(custom): fix per-config rename setting bugs 97f7cd8, closes #510 #508
* :bug: Fix(custom): wait for tary windows loading before send clipboard data 68f4596, closes #481
* :hammer: Refactor(custom): use i18next for main process 888bbbd
* :package: Chore(custom): fix eslint plugin settings 6e76152
* :package: Chore(custom): update ESLint and TypeScript dependencies; add dist_electron to ignores 9ae2763
* :package: Chore(custom): update winget file 229fc9c
* :pencil: Docs(custom): update change  log for 3.4.0 130a390
* :pencil: Docs(custom): update changelog c8e7399
* :sparkles: Feature(custom): add longEdgeAsHeight setting for resize 0394bf1
* :sparkles: Feature(custom): add upload max concurrency and upload interval setting for api 2441360, closes #487
* :sparkles: Feature(custom): add watch for dontShowAgain to manage update tip visibility 64c59a4, closes #484
* :sparkles: Feature(custom): allow localhost access for IPv6 in POST request handling a4a2fb9
* :sparkles: Feature(custom): migrate sm.ms to s.ee b541563
* :sparkles: Feature(custom): optimize ext name get for local file b02ee17
* :sparkles: Feature(custom): optimize upload api copy 62f00d5
* :sparkles: Feature(custom): optimize version style in plugin page 4263843
* :sparkles: Feature(custom): support sha1,timestampS, fix rename bug in cloud and gallery 5e48e80
* :sparkles: Feature(custom): support watch file in clipboard c8771cf, closes #486
* :sparkles: Feature(custom): update core version 54d9fc3
* :sparkles: Feature(custom): update endpoint area for aliyun, qiniu, tencent cos d452859
* :sparkles: Feature(custom): update linux clipboard script for wayland 596d7af
* :sparkles: Feature(custom): update piclist-core 64f1f90
* :sparkles: Feature(custom): update s.ee website, optimize ui c1b86a1
* :sparkles: Feature(custom): uppercase image ext is now recognized as image in manage db1b58f
* :zap: Perf(custom): speed up software start up e99e68e, closes #489



##  (2026-02-11)

* :bug: Fix(custom): add fallback for webcontent f199694
* :pencil: Docs(custom): update release notes 442a809
* :sparkles: Feature(custom): always show base animation 3ddc8a2
* :sparkles: Feature(custom): migrate to s.ee, fix compress issue 5f0645a



##  (2026-02-02)

* :bug: Fix(custom): avoid undefined error c1b1350
* :bug: Fix(custom): fix the issue of webcontents cab9445
* :bug: Fix(custom): update scripts f95b855
* :package: Chore(custom): update scripts a2e919f
* :package: Chore(custom): update winget file to 3.3.0 aeca7b8
* :pencil: Docs(custom): add https://github.com/Kuingsmile/piclist-ScriptsHub 345bd1e
* :pencil: Docs(custom): update changelog for 3.3.1 c83529b
* :pencil: Docs(custom): update reademe img link d6b7a00
* :sparkles: Feature(custom): add bucket search 07453b0, closes #466
* :sparkles: Feature(custom): add desc for how to debug script in template #468 ee9f22d, closes #468
* :sparkles: Feature(custom): optimize gallery sort trigger logic b217895, closes #470
* :sparkles: Feature(custom): optimize message toast 3cafd5a
* :sparkles: Feature(custom): optimze color of scripts action button a0f3b53
* :sparkles: Feature(custom): support read .env file in script system e194754
* :sparkles: Feature(custom): support script market and share or download scripts db619d7
* :sparkles: Feature(custom): upgrade core 1f36cf3
* :sparkles: Feature(custom): use cdn to avoid github api rate limit a36f1cb



##  (2026-01-27)

* :bug: Fix(custom): fix an issue of per-picbed watermark type setting button 8357d3a
* :bug: Fix(custom): fix broken link in readme 7a7fb20
* :bug: Fix(custom): fix broken of default button of config page 58447d6
* :bug: Fix(custom): fix guide page location issue 258ed48
* :bug: Fix(custom): fix some ui issue 81ac1bb
* :bug: Fix(custom): fix sort drop down content css issue ffcb779, closes #460
* :bug: Fix(custom): fix task list length badge postion 4cfa61c
* :bug: Fix(custom): fix the release note css under dark mode 4ffa72c
* :bug: Fix(custom): fix the update page release note under dark mode d91de79
* :bug: Fix(custom): fix the value not update issue when set per picbed preprocess cf02a8f
* :bug: Fix(custom): fix theme update func 0bf1e2b
* :bug: Fix(custom): fix tray page ui issue 95d6976
* :bug: Fix(custom): fix ui of task panel c7e3442
* :bug: Fix(custom): fix uppercase issue 9c78c54
* :bug: Fix(custom): missing i18n type ce4a40b
* :bug: Fix(custom): optimize ui of upload page 274e65d
* :bug: Fix(custom): remove unused css style c938cbf
* :construction: WIP(custom): migrate to tailwind, refator gallery page 11ac8b3
* :construction: WIP(custom): migrate to tailwindcss ddb8949
* :construction: WIP(custom): optimzie setting page and add several custom components d997348
* :construction: WIP(custom): re-design manage main page f743031
* :hammer: Refactor(custom): refactor mini toolbox shorkey page 60a7e2a
* :hammer: Refactor(custom): remove cross-env 07c0805
* :hammer: Refactor(custom): remove unused file 7f3f59c
* :hammer: Refactor(custom): update i18n d4b65c5
* :hammer: Refactor(custom): use custom button components in upload task page a5c07f2
* :package: Chore(custom): add 7z in build target 8c720ef
* :package: Chore(custom): add a new build action 796fb98
* :package: Chore(custom): add prepare scripts and update action 41f8a5d
* :package: Chore(custom): update build param 20a0de0
* :package: Chore(custom): update changelog for 3.3.0 081f629
* :package: Chore(custom): update publish workflow 78ccf30
* :package: Chore(custom): update scripts b40188c
* :package: Chore(custom): update winget file abbdf53
* :package: Chore(custom): update winget to 3.2.2 3cc30c8
* :pencil: Docs(custom): update changelog for 3.3.0 31d7267
* :pencil: Docs(custom): update development docs 529ae22
* :pencil: Docs(custom): update docs for theme system 00966bd
* :pencil: Docs(custom): update docs with new image cc1236d
* :pencil: Docs(custom): update docs with new UI image d93d324
* :pencil: Docs(custom): update readme d30b3d5
* :sparkles: Feature(custom): add 3s intermedia to avoid github api rate limit 9910973
* :sparkles: Feature(custom): add advanced animation 0fac820
* :sparkles: Feature(custom): add guide page for first time use fa4ef9f
* :sparkles: Feature(custom): add mirgration support from installation 235dbee
* :sparkles: Feature(custom): add new script system 9c86989, closes #462
* :sparkles: Feature(custom): add plugin browser dialog 8b0b476
* :sparkles: Feature(custom): add purple theme, update gemini theme 5169f00
* :sparkles: Feature(custom): add several new features for manage bucket page b6fba7d
* :sparkles: Feature(custom): add update for portable mode 842a7a8
* :sparkles: Feature(custom): allow user to edit theme file e16a3dd
* :sparkles: Feature(custom): avoide overwrite css file if already exist 5e73e1a
* :sparkles: Feature(custom): change default start mode 522efd8
* :sparkles: Feature(custom): ensure dir exist before open 77f1303
* :sparkles: Feature(custom): filter list in gallery page now sync with visiable setting 085a12d
* :sparkles: Feature(custom): matched url is shown in gallery edit dialog 851e5c7
* :sparkles: Feature(custom): migrate all pages to tailwind 88a5a80
* :sparkles: Feature(custom): new manage setting and login page 63b82e7
* :sparkles: Feature(custom): optimize auto-upload pipeline db8dd19
* :sparkles: Feature(custom): optimize hover ui 2578825
* :sparkles: Feature(custom): optimize image process setting page d0853cc
* :sparkles: Feature(custom): optimize imported css file rename f3ae71b
* :sparkles: Feature(custom): optimize logic to get raw data from reactive object 55c0026
* :sparkles: Feature(custom): optimize manage main page 6ac1b64
* :sparkles: Feature(custom): optimize picbed config page 80523e0
* :sparkles: Feature(custom): optimize plugin page 547588c
* :sparkles: Feature(custom): optimize scripts for gallery item delete 0145ce2
* :sparkles: Feature(custom): optimize theme download logic f7667b5
* :sparkles: Feature(custom): optimize ui of gallery page fc53c27
* :sparkles: Feature(custom): optimize UI of multiple pages 8cff2c2
* :sparkles: Feature(custom): optimize UI of process page 0801bf0
* :sparkles: Feature(custom): optimize ui of script page 682e703
* :sparkles: Feature(custom): optimize UI of setting page 16da28e
* :sparkles: Feature(custom): optimize ui of several buttons 800c9be
* :sparkles: Feature(custom): optimize ui under dark mode and remove unused css 49d2d26
* :sparkles: Feature(custom): optimize url format list label 6e00317
* :sparkles: Feature(custom): refactor the logic of config data d98f955
* :sparkles: Feature(custom): remove some border for better ui bccb33e
* :sparkles: Feature(custom): set language to system language at first start up f5ff523
* :sparkles: Feature(custom): show selected image number in gallery page af0bb04
* :sparkles: Feature(custom): status of filter bar is persist now f5babad
* :sparkles: Feature(custom): support custom background image d64cf2d
* :sparkles: Feature(custom): support custom background image opacity and blur a6f54e6
* :sparkles: Feature(custom): support indicate current picbed config page 79808e7
* :sparkles: Feature(custom): support open and edit config file in software a10e701
* :sparkles: Feature(custom): support theme system and add a new theme hub for piclist 50a59a1
* :sparkles: Feature(custom): update css style deafefb
* :sparkles: Feature(custom): update docs f4f9938
* :sparkles: Feature(custom): use custom button in qr page 5de725c
* :zap: Perf(custom): improve init perf of several pages 2c13ae6
* :zap: Perf(custom): reduce idle memory usage by 60 percent f129018
* :zap: Perf(custom): reduce init time of gallery page and upload page form 100ms to 6ms 3775e1f



##  (2026-01-14)

* :bug: Fix(custom): fix the second picbed upload issue 52f3823
* :package: Chore(custom): update winget file ab1cd59
* :sparkles: Feature(custom): trim trailing slash from host url in lsky delete api #456 2847384, closes #456
* :sparkles: Feature(custom): trim trailing slash from URL in delete API requests 76e7d87



##  (2026-01-13)

* :bug: Fix(custom): add missing i18n field 71c62ff
* :bug: Fix(custom): fix an issue task interval can't set to lower than 100s and secondary upoload not f32c368
* :bug: Fix(custom): fix an issue the list is covered in toolbox page 9accc4e
* :bug: Fix(custom): fix an issue the picbed switch window can't scroll in manage page 719e8cb
* :bug: Fix(custom): fix an issue the qr-code dropdown list is covered 62a9e2b
* :bug: Fix(custom): fix the picbeds list doesn't change after language change a57afd4
* :construction: WIP(custom): optimize UI of uploader config page a620414
* :package: Chore(custom): optimize for linux building 6ff7461
* :package: Chore(custom): remove snapcraft 30d1032
* :package: Chore(custom): update action file c917ee3
* :package: Chore(custom): update winget file 8e6f4f9
* :pencil: Docs(custom): update changelog 71cbf9d
* :pencil: Docs(custom): update release  note cce3020
* :sparkles: Feature(custom): add favorite icon in picbed config page and optimize UI c03d23b
* :sparkles: Feature(custom): add infinite scroll animation for favorite badge b5fc950
* :sparkles: Feature(custom): allow user to add up to 6 favorite picbes in upload page, and quick sele 49b5f7a
* :sparkles: Feature(custom): enhance image selection handling, improve experience 178af38
* :sparkles: Feature(custom): hide sensitive keys by default, and add eye icon to switch 9793fb2
* :sparkles: Feature(custom): hide the small addFiles button if task list length is 0 9b4e762
* :sparkles: Feature(custom): optimize file name display in manage page 5e665bc
* :sparkles: Feature(custom): optimize manage setting and picbed switch page ui 7f85ce5
* :sparkles: Feature(custom): optimize the file select experience in manage file explorer page 35377e0
* :sparkles: Feature(custom): optimize the logic of second picbed upload, and fix a bug of local picbe e69ebd9
* :sparkles: Feature(custom): prevent click action if favorite picbed is already current default picbe 163d4ee
* :sparkles: Feature(custom): release not now use markdown render, also optimize UI dispaly of update  2443f56
* :sparkles: Feature(custom): the current tab status in setting page is saved 48bf058



##  (2026-01-10)

* :arrow_up: Upgrade(custom): upgrade core 357b8cc
* :arrow_up: Upgrade(custom): upgrade s3 package 4d074e8
* :bug: Fix(custom): fix an issue settings will be saved multi times in process setting page acbe646
* :bug: Fix(custom): fix formatobjmap save issue and optimize ux 8f7da6e
* :bug: Fix(custom): fix the double v in version page 5460bd7
* :bug: Fix(custom): remove console.log 3f1e623
* :construction: WIP(custom): support picbed specific image preprocess and rename config a45fd38
* :package: Chore(custom): optimize file upload workflow e744b08
* :package: Chore(custom): update build action for linux arm64 0c44175
* :package: Chore(custom): update winget file 00a6346
* :pencil: Docs(custom): change filename of readme f506daa
* :pencil: Docs(custom): update docs f4ea567
* :pencil: Docs(custom): update docs 675180a
* :sparkles: Feature(custom): add custom update page a29c1fa
* :sparkles: Feature(custom): add per picbed rename setting b148eee
* :sparkles: Feature(custom): add per picbed setting button in edit page 3865401
* :sparkles: Feature(custom): add upload task system 1398621
* :sparkles: Feature(custom): imporve page loading performance and remove duplicated init call a569068
* :sparkles: Feature(custom): optimize per picbed setting logic when the value is same to default 68845d5
* :sparkles: Feature(custom): per picbed setting now show the same value with gloabl set to avoid misl a12ff2a
* :sparkles: Feature(custom): support picbed specific compress/watermark/skip settings, change webp to ef7b338
* :sparkles: Feature(custom): tab state of pre-process page is persistent c7509a7



##  (2026-01-03)

* :bug: Fix(custom): fix a bug that the update progress bar not show 760ab51
* :bug: Fix(custom): fix an issue setting copy format will result ui collapse 3876a5a
* :bug: Fix(custom): fix an issue the image in local can't show in manage page 0db5926
* :bug: Fix(custom): fix info copy bug and optimize loading toast 11ee6a7
* :hammer: Refactor(custom): change type defination in universal to global 5ea2517
* :hammer: Refactor(custom): use new useTemplateRef of vue 3.5 21e79af
* :package: Chore(custom): add editorconfig file a5afffd
* :package: Chore(custom): add permissions setting for workfolw file 0c7fa06
* :package: Chore(custom): update winget file d10e3d1
* :pencil: Docs(custom): prepare for new version 390930e
* :sparkles: Feature(custom): add rotate for pin icon of title bar and backgroud color for button fa6f2a9
* :sparkles: Feature(custom): add selected inhint and optimize UI of manage file explorer page 94fe4f4
* :sparkles: Feature(custom): add strict search for plugin search, avoid unrelated results 1735516
* :sparkles: Feature(custom): optimize bucket page display b886005
* :sparkles: Feature(custom): optimize upload page and download page in manage 58f6fa4
* :sparkles: Feature(custom): optmize gallery page and manage login page layout dbda618
* :zap: Perf(custom): remove backdrop-filter for better performance 34fde7a
* Update dependency got to v14.6.6 (#436) 6f44cf1, closes #436
* Update dependency vue-i18n to v11.2.8 (#440) 8a4e4d0, closes #440



##  (2025-12-31)

* :bug: Fix(custom): fix an issue eslint not worked as expected b53eccc
* :bug: Fix(custom): fix gitee sync bug 07c4bd7
* :construction: WIP(custom): optimize gallery db sync logic and force refresh gallery 0ae680d
* :construction: WIP(custom): support sync gallery db file 6a8d3f6, closes #355 #417
* :package: Chore(custom): update gitignore file 4fb5a26
* :package: Chore(custom): update winget file 33358ce
* :package: Chore(custom): update workflow 391c52b
* :pencil: Docs(custom): update docs 5a6ef59
* :sparkles: Feature(custom): automatically save config change of image process setting 95cc775, closes #412
* :sparkles: Feature(custom): change the position of save/cancel button in advanced rename page 33ccd4b
* :sparkles: Feature(custom): optimize image process setting page b5802cf
* :sparkles: Feature(custom): optimize picbed config edit page 5ce2397
* :sparkles: Feature(custom): optimize UI of config sync panel and dialog edff735
* :sparkles: Feature(custom): optimize UI of setting page 0dee36e
* :sparkles: Feature(custom): optimize uploader config setting page c36c931
* :sparkles: Feature(custom): support adjust grid size in gallery page a769123, closes #419
* :sparkles: Feature(custom): support duplicate config and the UI of confirm/input box is optimized c7fd139
* :sparkles: Feature(custom): upgrade to electron v39 and electron-vite 5.0, suppress derecation notif a4c9237
* Add renovate.json (#426) 7a2a10a, closes #426
* Update dependency @smithy/node-http-handler to v4.4.7 (#427) b36cc23, closes #427
* Update dependency @types/node to v24.10.4 (#428) f8f17fb, closes #428
* Fix(ui): macos displays Windows title bar (#421) 263a306, closes #421



##  (2025-11-18)

* :arrow_up: Upgrade(custom): upgrade aws sdk 30b54cb
* :arrow_up: Upgrade(custom): upgrade core 0c3a52d
* :arrow_up: Upgrade(custom): upgrade deps 0e75740
* :arrow_up: Upgrade(custom): upgrade deps 2dfff83
* :bug: Fix(custom): add download finished and failed tab contents 1b01455, closes #409
* :bug: Fix(custom): encode preSignedUrl to ensure valid URL format 631042e, closes #410
* :bug: Fix(custom): fix an issue shortkey can't be disabled 50a84e9, closes #403
* :bug: Fix(custom): fix gallery scroll bug 264fbbf
* :bug: Fix(custom): prevent image dragging and selection in app icon 921744c, closes #400
* :package: Chore(custom): migrate macos-13 to macos-15 for action c4df225
* :package: Chore(custom): remove unneeded console.log 86b122c
* :package: Chore(custom): update winget file 5425714
* :pencil: Docs(custom): update changelog ffbc44a
* :pencil: Docs(custom): update changelog for 3.1.0 a272b0a
* :pencil: Docs(custom): update readme 95bed5e
* :sparkles: Feature(custom): optimize result notification for multi-upload 9ff9aef, closes #404



##  (2025-09-29)

* :arrow_up: Upgrade(custom): upgrade deps bedf124
* :arrow_up: Upgrade(custom): upgrade deps 5552242
* :arrow_up: Upgrade(custom): upgrade electron version ce3a281
* :arrow_up: Upgrade(custom): upgrade vue-i18n caec9bf
* :bug: Fix(custom): fix auto start on linux 94056a1, closes #394
* :bug: Fix(custom): fix css under dark mode for bucket page 6538c18
* :bug: Fix(custom): fix webdav sync issues 0fac111, closes #383
* :hammer: Refactor(custom): remove unused debug log c5a6b65
* :package: Chore(custom): remove tg group 5b79e43
* :package: Chore(custom): remove unused scripts 3f84bc8
* :package: Chore(custom): update winget file ec878b2
* :pencil: Docs(custom): update changelog b209046
* :sparkles: Feature(custom): optimize image preview for gallery page a72750c, closes #386
* :sparkles: Feature(custom): optimize sync dialog a15befe
* :sparkles: Feature(custom): rewrite the webserver ui 1f745c3
* :sparkles: Feature(custom): support sha256 placeholder for rename 730dfe6, closes #393



##  (2025-09-03)

* :bug: Fix(custom): fix the paging issue of manage page cf28cc3, closes #385
* :bug: Fix(custom): fix webdav buffer usage 58ba833, closes #384
* :package: Chore(custom): update winget to 3.0.3 ef7752b
* :pencil: Docs(custom): update changelog d73f314



##  (2025-08-29)

* :arrow_up: Upgrade(custom): upgrade electron 34be42d
* :hammer: Refactor(custom): refactor manage api to be more concise 7df95c8
* :package: Chore(custom): reduce package size f7e46b0
* :package: Chore(custom): reduce package size , exclude typescript b74ab0e
* :package: Chore(custom): update winget manifest file a6d5487
* :pencil: Docs(custom): prepare for 3.0.3 5c7e4d2
* :sparkles: Feature(custom): add log for cloud delete 3e98fd4
* :sparkles: Feature(custom): add release note page 692b402
* :sparkles: Feature(custom): support upload multiple urls e76b84b



##  (2025-08-21)

* :arrow_up: Upgrade(custom): update piclist-core 7b47e2a
* :bug: Fix(custom): fix drag upload issue and mime error 023250f, closes #373
* :bug: Fix(custom): fix picbed config  reset issue 934a716, closes #375
* :bug: Fix(custom): optimize minipage ui #374 c6537c1, closes #374
* :pencil: Docs(custom): update changelog 7241d63
* :pencil: Docs(custom): update readme b1fb31d
* :sparkles: Feature(custom): add gallery picbed filter fbf0dcc, closes #309
* :sparkles: Feature(custom): add sort type indicate #374 6b45632, closes #374
* :sparkles: Feature(custom): add support for per-picbed image process setting 870c650
* :sparkles: Feature(custom): optimize batch copy logic d4313f2, closes #374
* :zap: Perf(custom): optimize random string generation algorithm dbade21



##  (2025-08-19)

* :bug: Fix(custom): fix copy button dropdown ui 49e139f, closes #363
* :bug: Fix(custom): fix copy item order issue 8df94c0, closes #386
* :bug: Fix(custom): fix loglevel setting e5b35a0
* :bug: Fix(custom): fix minipage css error 228b965, closes #369
* :bug: Fix(custom): remove some filename validate rule 89bf29b, closes #366
* :bug: Fix(custom): remove usage of router-link 6065002
* :package: Chore(custom): update winget file 284f381
* :pencil: Docs(custom): update changelog f775492



##  (2025-08-15)

* :arrow_up: Upgrade(custom): upgrade electron 0ae27cf
* :art: Style(custom): lint code f11a426
* :art: Style(custom): only upload installer in action 68cf0bc
* :bug: Fix(custom): fix alist delete bugs when used in api 4ac24c8, closes #337
* :bug: Fix(custom): fix config form validate issue 7f37dd2
* :bug: Fix(custom): fix delete api 0feca7b
* :bug: Fix(custom): fix delete bug when using in render process 89976c7
* :bug: Fix(custom): fix delete button css 9e243b0
* :bug: Fix(custom): fix drag upload of upload page 0bf435a
* :bug: Fix(custom): fix file selection bug in upload page fe945a0
* :bug: Fix(custom): fix macos build error 6147211
* :bug: Fix(custom): fix memory leak issues 1a35831
* :bug: Fix(custom): fix resources path 74a3333
* :bug: Fix(custom): fix shell-path usage for macos 8102246
* :bug: Fix(custom): fix static assets bugs 5cfeaad
* :bug: Fix(custom): fix titlebar in macos 9d4e280
* :bug: Fix(custom): fix typos f232ca0
* :bug: Fix(custom): fix webdav backup bug for custom path close #347 6474788, closes #347
* :bug: Fix(custom): fix window.prompt usage 66469ae
* :bug: Fix(custom): remove unused files c04fedc
* :bug: Fix(custom): truncate update log for better readability in dialog 9084a30
* :construction: WIP(custom): rewrite manage page a0cfd2a
* :construction: WIP(custom): v3.0.0 migrate to vite and esm 054f4b4
* :hammer: Refactor(custom): change eol to lf 70c46d6
* :hammer: Refactor(custom): remove debug code cd76bc7
* :package: Chore(custom): add arm64 build test 6785e1d
* :package: Chore(custom): add arm64 support for Windows in config and update download links 11341c0
* :package: Chore(custom): add build test action file ed02d00
* :package: Chore(custom): add gitattributes file 992b893
* :package: Chore(custom): add i18n check scripts and action ce200fe
* :package: Chore(custom): add token env in action edc7ca4
* :package: Chore(custom): add winget manifest file 481bba1
* :package: Chore(custom): allow blank issue 73810b8
* :package: Chore(custom): modify asarunpack setting 3ebbeb4
* :package: Chore(custom): modify link and sha256 scripts b7d7bad
* :package: Chore(custom): remove universal build on macos d3a7f1b
* :package: Chore(custom): remove unused files 15e2f11
* :package: Chore(custom): remove unused resource files ff95e0f
* :package: Chore(custom): skip code sign on arm windows 4ff03ff
* :package: Chore(custom): update macos arm64 build 72327c0
* :package: Chore(custom): update release action 15d205b
* :package: Chore(custom): update release action for arm64 29ca49a
* :package: Chore(custom): update scripts and migrate to esm af4e814
* :package: Chore(custom): update test build action d75ec2e
* :package: Chore(custom): update test build file 1a9ab5b
* :pencil: Docs(custom): add install from winget 2b23890
* :pencil: Docs(custom): update 3.0.0 changelog bb881fa
* :pencil: Docs(custom): update comtributing guide 5738a9f
* :pencil: Docs(custom): update readme, prepare for 3.0.0 10eec56
* :sparkles: Feature(custom): add i18n fields bfb7222
* :sparkles: Feature(custom): add image watermark opacity setting 170c4ef, closes #348
* :sparkles: Feature(custom): add vitest and optimize performance of aeshelper 112c08d
* :sparkles: Feature(custom): change login card background ecc3908
* :sparkles: Feature(custom): change menu icon 35ff316
* :sparkles: Feature(custom): change menu order of navigation bar edf3ecc
* :sparkles: Feature(custom): enhance UI styles for Picgo settings and upload page ca95b7a
* :sparkles: Feature(custom): optimize bucket page background d2f4303
* :sparkles: Feature(custom): optimize color under dark mode of gallery and setting page b31428a
* :sparkles: Feature(custom): optimize i18n and platform funcs 70396c3
* :sparkles: Feature(custom): optimize mini page 32c3eab
* :sparkles: Feature(custom): optimize upload modal ui 8c80d51
* :sparkles: Feature(custom): remove use of element-plus b40eeee
* :sparkles: Feature(custom): rewrite gallery page for better performance fd9dac7
* :sparkles: Feature(custom): rewrite login page 3cb17aa
* :sparkles: Feature(custom): rewrite setting page, WIP 4b8bfde
* :sparkles: Feature(custom): rewrite titlebar and navigation UI 11dd2e7
* :sparkles: Feature(custom): rewrite toolbox page 6aebfcb
* :sparkles: Feature(custom): rewrite tray page for macos 1442724
* :sparkles: Feature(custom): rewrite upload and image process page b1f514e
* :sparkles: Feature(custom): rewrite upload config and plugin page a9c7cec
* :sparkles: Feature(custom): split i18n in main and renderer, use vue-i18n 236b7c6
* :sparkles: Feature(custom): support collapse navi bar d4af5fc
* :sparkles: Feature(custom): upgrade core to 2.0.0 9cc6704
* :sparkles: Feature(custom): upload all files for test build fc14559
* :zap: Perf(custom): add memory monitor and optimiz memory usage f0b0e55
* fix(s3): Correctly handle file deletion with custom URL (#358) ae366ba, closes #358
* chore: Remove preload script and associated functionalities from the project f0039b9
* chore: Update(.gitignore): add desktop.ini, /dist, and /out to ignore list c80587a
* feat(i18n): remove unused translation keys (#344) 002b6c0, closes #344



## :tada: 2.9.9 (2025-06-12)


### :sparkles: Features

* **custom:** add support of skip process ([0f75afe](https://github.com/Kuingsmile/piclist/commit/0f75afe))
* **custom:** add WebDAV sync configuration options ([d5f137e](https://github.com/Kuingsmile/piclist/commit/d5f137e))
* **custom:** always copy workflow file for macos ([3a25da9](https://github.com/Kuingsmile/piclist/commit/3a25da9))
* **custom:** enhance Gallery page layout and styling for improved user experience ([060e215](https://github.com/Kuingsmile/piclist/commit/060e215))
* **custom:** enhance upload page UI and functionality ([89f8d4c](https://github.com/Kuingsmile/piclist/commit/89f8d4c))
* **custom:** make configuration properties optional for various services ([36706f9](https://github.com/Kuingsmile/piclist/commit/36706f9))
* **custom:** refactor plugin page ([a06b7e8](https://github.com/Kuingsmile/piclist/commit/a06b7e8))
* **custom:** remove auto replace of localhost to 0.0.0.0 ([9deda85](https://github.com/Kuingsmile/piclist/commit/9deda85))
* **custom:** reorder watermark position mapping for improved clarity ([711a89a](https://github.com/Kuingsmile/piclist/commit/711a89a))
* **custom:** update core ([e17b578](https://github.com/Kuingsmile/piclist/commit/e17b578)), closes [#329](https://github.com/Kuingsmile/piclist/issues/329)
* **custom:** update styles for improved UI in Plugin and UploaderConfig pages ([11c694d](https://github.com/Kuingsmile/piclist/commit/11c694d))


### :pencil: Documentation

* **custom:** add official website section to README files ([ea0d19c](https://github.com/Kuingsmile/piclist/commit/ea0d19c))
* **custom:** update release notes for v2.9.9 with new features and important changes ([9080535](https://github.com/Kuingsmile/piclist/commit/9080535))


### :package: Chore

* **custom:** add lint fix ([b0a4454](https://github.com/Kuingsmile/piclist/commit/b0a4454))
* **custom:** add windows arm test workflow ([205f1ce](https://github.com/Kuingsmile/piclist/commit/205f1ce))
* **custom:** test arm64 workflow ([c715f25](https://github.com/Kuingsmile/piclist/commit/c715f25))
* **custom:** update scripts ([5c42690](https://github.com/Kuingsmile/piclist/commit/5c42690))
* **custom:** upgrade setup-node action to v4 in CI workflows ([8ca0bbc](https://github.com/Kuingsmile/piclist/commit/8ca0bbc))


### :back: Revert

* **custom:** revert UI chage, delayed to next major version ([8b92501](https://github.com/Kuingsmile/piclist/commit/8b92501))



## :tada: 2.9.8 (2025-03-04)


### :bug: Bug Fixes

* **custom:** fix alist url bug ([6a66260](https://github.com/Kuingsmile/piclist/commit/6a66260))
* **custom:** fix cache issues in gallery image ([9a93314](https://github.com/Kuingsmile/piclist/commit/9a93314)), closes [#288](https://github.com/Kuingsmile/piclist/issues/288)


### :package: Chore

* **custom:** change eslint setting ([da75b4b](https://github.com/Kuingsmile/piclist/commit/da75b4b))


### :pencil: Documentation

* **custom:** new readme.md ([c85b6a4](https://github.com/Kuingsmile/piclist/commit/c85b6a4))
* **custom:** prepare for new version ([601e89a](https://github.com/Kuingsmile/piclist/commit/601e89a))
* **custom:** update readme ([0da3b12](https://github.com/Kuingsmile/piclist/commit/0da3b12))
* **custom:** update typora setting instructions ([58991e3](https://github.com/Kuingsmile/piclist/commit/58991e3))



## :tada: 2.9.7 (2024-12-30)


### :bug: Bug Fixes

* **custom:** fix file delete bug ([e2e802b](https://github.com/Kuingsmile/piclist/commit/e2e802b))
* **custom:** fix start mode in mac and win ([8815089](https://github.com/Kuingsmile/piclist/commit/8815089)), closes [#281](https://github.com/Kuingsmile/piclist/issues/281)
* **custom:** fix webdav rename bug ([2bdd2d5](https://github.com/Kuingsmile/piclist/commit/2bdd2d5)), closes [#278](https://github.com/Kuingsmile/piclist/issues/278)


### :pencil: Documentation

* **custom:** prepare for new version ([24d8b01](https://github.com/Kuingsmile/piclist/commit/24d8b01))



## :tada: 2.9.6 (2024-12-04)


### :bug: Bug Fixes

* **custom:** fix auto name bug ([84be430](https://github.com/Kuingsmile/piclist/commit/84be430))
* **custom:** fix plugin search bug ([3455c08](https://github.com/Kuingsmile/piclist/commit/3455c08)), closes [#269](https://github.com/Kuingsmile/piclist/issues/269)


### :pencil: Documentation

* **custom:** prepare for new version ([a6a2f9a](https://github.com/Kuingsmile/piclist/commit/a6a2f9a))



## :tada: 2.9.5 (2024-11-16)


### :sparkles: Features

* **custom:** add support for sink ([b843278](https://github.com/Kuingsmile/piclist/commit/b843278)), closes [#254](https://github.com/Kuingsmile/piclist/issues/254)
* **custom:** optimize short url ([fd5316a](https://github.com/Kuingsmile/piclist/commit/fd5316a)), closes [#252](https://github.com/Kuingsmile/piclist/issues/252)
* **custom:** support use presigned url for image preview ([4209838](https://github.com/Kuingsmile/piclist/commit/4209838)), closes [#265](https://github.com/Kuingsmile/piclist/issues/265)


### :bug: Bug Fixes

* **custom:** await RPC call for download directory selection ([2079faa](https://github.com/Kuingsmile/piclist/commit/2079faa))
* **custom:** quality must be an int between 1-100 ([cd48b24](https://github.com/Kuingsmile/piclist/commit/cd48b24))


### :pencil: Documentation

* **custom:** prepare for 2.9.5 ([c5aaa37](https://github.com/Kuingsmile/piclist/commit/c5aaa37))
* **custom:** update FAQ ([a9eed2d](https://github.com/Kuingsmile/piclist/commit/a9eed2d))



## :tada: 2.9.4 (2024-10-22)


### :sparkles: Features

* **custom:** change default short key ([64fba8a](https://github.com/Kuingsmile/piclist/commit/64fba8a))
* **custom:** optimize second uploader ([0565ce3](https://github.com/Kuingsmile/piclist/commit/0565ce3)), closes [#241](https://github.com/Kuingsmile/piclist/issues/241) [#238](https://github.com/Kuingsmile/piclist/issues/238)
* **custom:** remove telegra.ph ([59ed79a](https://github.com/Kuingsmile/piclist/commit/59ed79a))


### :bug: Bug Fixes

* **custom:** fix gallery image delete bug ([d6f48e5](https://github.com/Kuingsmile/piclist/commit/d6f48e5)), closes [#239](https://github.com/Kuingsmile/piclist/issues/239)
* **custom:** fix webdav url bug ([07cf63a](https://github.com/Kuingsmile/piclist/commit/07cf63a)), closes [#243](https://github.com/Kuingsmile/piclist/issues/243)


### :pencil: Documentation

* **custom:** prepare for 2.9.4 ([4b12e42](https://github.com/Kuingsmile/piclist/commit/4b12e42))



## :tada: 2.9.3 (2024-08-22)


### :sparkles: Features

* **custom:** add advanced picbed manual link ([26149ad](https://github.com/Kuingsmile/piclist/commit/26149ad))
* **custom:** remove some dev output ([a046b40](https://github.com/Kuingsmile/piclist/commit/a046b40))
* **custom:** support avif picture preview ([630eb03](https://github.com/Kuingsmile/piclist/commit/630eb03))
* **custom:** support secondary picbed upload ([8962a46](https://github.com/Kuingsmile/piclist/commit/8962a46)), closes [#226](https://github.com/Kuingsmile/piclist/issues/226)


### :bug: Bug Fixes

* **custom:** fix piclist picbed bugs ([893da24](https://github.com/Kuingsmile/piclist/commit/893da24)), closes [#236](https://github.com/Kuingsmile/piclist/issues/236)
* **custom:** fix type error ([6bf6d6b](https://github.com/Kuingsmile/piclist/commit/6bf6d6b))


### :pencil: Documentation

* **custom:** prepare for new version ([0007d9a](https://github.com/Kuingsmile/piclist/commit/0007d9a))



## :tada: 2.9.2 (2024-07-30)


### :sparkles: Features

* **custom:** add advanced picbed ([60d2a01](https://github.com/Kuingsmile/piclist/commit/60d2a01))
* **custom:** optimize gallery page performance ([3cfa9f5](https://github.com/Kuingsmile/piclist/commit/3cfa9f5)), closes [#225](https://github.com/Kuingsmile/piclist/issues/225)


### :pencil: Documentation

* **custom:** prepare for 2.9.2 ([5ebe10c](https://github.com/Kuingsmile/piclist/commit/5ebe10c))
* **custom:** update readme ([48d24f6](https://github.com/Kuingsmile/piclist/commit/48d24f6))



## :tada: 2.9.1 (2024-07-07)


### :sparkles: Features

* **custom:** add alist support ([bead8a2](https://github.com/Kuingsmile/piclist/commit/bead8a2))
* **custom:** add build in alist support and fix gallery bug ([875d034](https://github.com/Kuingsmile/piclist/commit/875d034)), closes [#218](https://github.com/Kuingsmile/piclist/issues/218)
* **custom:** optimize upload progress ([0039399](https://github.com/Kuingsmile/piclist/commit/0039399))
* **custom:** upgrade core ([6aa7311](https://github.com/Kuingsmile/piclist/commit/6aa7311))


### :bug: Bug Fixes

* **custom:** fix picbed config page css ([d7e0f56](https://github.com/Kuingsmile/piclist/commit/d7e0f56)), closes [#213](https://github.com/Kuingsmile/piclist/issues/213)
* **custom:** fix rename window bug ([0b670a8](https://github.com/Kuingsmile/piclist/commit/0b670a8)), closes [#58](https://github.com/Kuingsmile/piclist/issues/58)
* **custom:** fix s3 delete bug ([b30dc4d](https://github.com/Kuingsmile/piclist/commit/b30dc4d)), closes [#212](https://github.com/Kuingsmile/piclist/issues/212)


### :pencil: Documentation

* **custom:** add scoop-lemon as install method ([09bf847](https://github.com/Kuingsmile/piclist/commit/09bf847))
* **custom:** fix docs typo ([dc70648](https://github.com/Kuingsmile/piclist/commit/dc70648))
* **custom:** update 2.9.1 changelog ([2bdb79f](https://github.com/Kuingsmile/piclist/commit/2bdb79f))



# :tada: 2.9.0 (2024-06-14)


### :sparkles: Features

* **custom:** add tray tooltip ([8a565c1](https://github.com/Kuingsmile/piclist/commit/8a565c1))
* **custom:** optimize get config speed ([106290f](https://github.com/Kuingsmile/piclist/commit/106290f))
* **custom:** refactor all main ipc event ([5ddc182](https://github.com/Kuingsmile/piclist/commit/5ddc182))
* **custom:** smms delete for repeat file ([07e7a26](https://github.com/Kuingsmile/piclist/commit/07e7a26))
* **custom:** support create bucket for s3 ([226f170](https://github.com/Kuingsmile/piclist/commit/226f170))
* **custom:** update i18n force update ([e9c386d](https://github.com/Kuingsmile/piclist/commit/e9c386d))
* **custom:** use new ssh2 and node-ssh ([2290e4e](https://github.com/Kuingsmile/piclist/commit/2290e4e))


### :bug: Bug Fixes

* **custom:** change manage file name ([d7028fc](https://github.com/Kuingsmile/piclist/commit/d7028fc))
* **custom:** fix bug while using webp plugin ([30341d4](https://github.com/Kuingsmile/piclist/commit/30341d4)), closes [#205](https://github.com/Kuingsmile/piclist/issues/205)
* **custom:** fix css error ([0c241bc](https://github.com/Kuingsmile/piclist/commit/0c241bc))
* **custom:** fix url copy error for dirs ([f1a7a13](https://github.com/Kuingsmile/piclist/commit/f1a7a13))


### :pencil: Documentation

* **custom:** v2.9.0 changelog ([7226cc8](https://github.com/Kuingsmile/piclist/commit/7226cc8))



## :tada: 2.8.6 (2024-05-26)


### :sparkles: Features

* **custom:** add ipc event handlers for mini window icon and set on top ([892a147](https://github.com/Kuingsmile/piclist/commit/892a147))
* **custom:** improve speed of download config files ([e16737e](https://github.com/Kuingsmile/piclist/commit/e16737e))
* **custom:** update manual source URL based on language configuration ([3587bc5](https://github.com/Kuingsmile/piclist/commit/3587bc5))
* **custom:** update manual url for en language ([e6ee325](https://github.com/Kuingsmile/piclist/commit/e6ee325))
* **custom:** write delete msg to log file ([16d6a19](https://github.com/Kuingsmile/piclist/commit/16d6a19))


### :bug: Bug Fixes

* **custom:** fix el-select option display problem ([4f95014](https://github.com/Kuingsmile/piclist/commit/4f95014))
* **custom:** remove listener before unmount ([8b21e84](https://github.com/Kuingsmile/piclist/commit/8b21e84))


### :pencil: Documentation

* **custom:** prepare for 2.8.6 ([4887090](https://github.com/Kuingsmile/piclist/commit/4887090))


### :zap: Performance Improvements

* **custom:** improve the performance of clipboard watching ([4a0a882](https://github.com/Kuingsmile/piclist/commit/4a0a882))


### :package: Chore

* **custom:** update to macos-12 for action ([5eb3c9d](https://github.com/Kuingsmile/piclist/commit/5eb3c9d))



## :tada: 2.8.5 (2024-05-13)


### :sparkles: Features

* **custom:** add support for oss-cn-wuhan ([0153991](https://github.com/Kuingsmile/piclist/commit/0153991))
* **custom:** optimize aws s3 and buildin rename ([9ca0e4b](https://github.com/Kuingsmile/piclist/commit/9ca0e4b))
* **custom:** optimize upload api ([e4c4a6f](https://github.com/Kuingsmile/piclist/commit/e4c4a6f))


### :pencil: Documentation

* **custom:** prepare for v2.8.5 ([3d3b80f](https://github.com/Kuingsmile/piclist/commit/3d3b80f))



## :tada: 2.8.4 (2024-04-28)


### :sparkles: Features

* **custom:** add feedback entry ([2087d9a](https://github.com/Kuingsmile/piclist/commit/2087d9a))
* **custom:** auto refresh after change custom url ([939c907](https://github.com/Kuingsmile/piclist/commit/939c907)), closes [#191](https://github.com/Kuingsmile/piclist/issues/191)
* **custom:** change timestamp to milliseconds ([25648ea](https://github.com/Kuingsmile/piclist/commit/25648ea)), closes [#194](https://github.com/Kuingsmile/piclist/issues/194)


### :bug: Bug Fixes

* **custom:** fix  aws s3 urlprefix bug ([3681681](https://github.com/Kuingsmile/piclist/commit/3681681))


### :pencil: Documentation

* **custom:** prepare for 2.8.4 ([bcb4760](https://github.com/Kuingsmile/piclist/commit/bcb4760))



## :tada: 2.8.3 (2024-04-11)


### :sparkles: Features

* **custom:** exclude gif from format convert ([0b0b2ad](https://github.com/Kuingsmile/piclist/commit/0b0b2ad))



## :tada: 2.8.2 (2024-04-11)


### :bug: Bug Fixes

* **custom:** exclude gif from format convert ([715f662](https://github.com/Kuingsmile/piclist/commit/715f662))
* **custom:** fix rename window bug ([45fae30](https://github.com/Kuingsmile/piclist/commit/45fae30)), closes [#186](https://github.com/Kuingsmile/piclist/issues/186) [#117](https://github.com/Kuingsmile/piclist/issues/117)
* **custom:** fix rename window position bug ([1798220](https://github.com/Kuingsmile/piclist/commit/1798220))
* **custom:** fix watermark bug ([a6e3542](https://github.com/Kuingsmile/piclist/commit/a6e3542)), closes [#188](https://github.com/Kuingsmile/piclist/issues/188)


### :pencil: Documentation

* **custom:** prepare for 2.8.2 ([ef9d34c](https://github.com/Kuingsmile/piclist/commit/ef9d34c))



## :tada: 2.8.1 (2024-04-09)


### :sparkles: Features

* **custom:** add api doc for 36677 port ([872a1a7](https://github.com/Kuingsmile/piclist/commit/872a1a7))
* **custom:** add buildin web server ([ab8b62e](https://github.com/Kuingsmile/piclist/commit/ab8b62e)), closes [#180](https://github.com/Kuingsmile/piclist/issues/180)
* **custom:** add log for image processing ([e4c1c7f](https://github.com/Kuingsmile/piclist/commit/e4c1c7f))
* **custom:** add u flag for gallery regexp match ([aa9e535](https://github.com/Kuingsmile/piclist/commit/aa9e535))
* **custom:** change buildin rename md5 calculate ([bf8d7b4](https://github.com/Kuingsmile/piclist/commit/bf8d7b4)), closes [#178](https://github.com/Kuingsmile/piclist/issues/178)
* **custom:** exclude svg from watermarker ([75b0c7f](https://github.com/Kuingsmile/piclist/commit/75b0c7f)), closes [#182](https://github.com/Kuingsmile/piclist/issues/182)
* **custom:** optimize the processing of upload path and custom url ([ae40a16](https://github.com/Kuingsmile/piclist/commit/ae40a16))
* **custom:** optimize webServer ([e6e9472](https://github.com/Kuingsmile/piclist/commit/e6e9472))
* **custom:** refactor upload and delete api ([475b85e](https://github.com/Kuingsmile/piclist/commit/475b85e))
* **custom:** update api doc ([922f04f](https://github.com/Kuingsmile/piclist/commit/922f04f))


### :bug: Bug Fixes

* **custom:** fix compatiblity with typora ([762913c](https://github.com/Kuingsmile/piclist/commit/762913c))
* **custom:** fix error handling in server startup ([cf0450f](https://github.com/Kuingsmile/piclist/commit/cf0450f))
* **custom:** fix image watermark bug ([8e5e6d4](https://github.com/Kuingsmile/piclist/commit/8e5e6d4))


### :pencil: Documentation

* **custom:** add tg group qr code ([5cd34a6](https://github.com/Kuingsmile/piclist/commit/5cd34a6))
* **custom:** prepare for 2.8.1 ([f73badd](https://github.com/Kuingsmile/piclist/commit/f73badd))
* **custom:** prepare for 2.81 ([0476346](https://github.com/Kuingsmile/piclist/commit/0476346))
* **custom:** update tg group link ([20f6acc](https://github.com/Kuingsmile/piclist/commit/20f6acc))



# :tada: 2.8.0 (2024-03-14)


### :sparkles: Features

* **custom:** add c1n token setting ([1fdc8fc](https://github.com/Kuingsmile/piclist/commit/1fdc8fc))
* **custom:** add support for cf worker short url service ([9c6504c](https://github.com/Kuingsmile/piclist/commit/9c6504c)), closes [#170](https://github.com/Kuingsmile/piclist/issues/170)
* **custom:** optimize aliyun upload ([2373c64](https://github.com/Kuingsmile/piclist/commit/2373c64))
* **custom:** support force refresh gallery page ([cafb4d5](https://github.com/Kuingsmile/piclist/commit/cafb4d5))


### :pencil: Documentation

* **custom:** prepare for v2.8.0 ([ac2cb0d](https://github.com/Kuingsmile/piclist/commit/ac2cb0d))
* **custom:** update docs ([8d46c9c](https://github.com/Kuingsmile/piclist/commit/8d46c9c))
* **custom:** update FAQ ([3e17647](https://github.com/Kuingsmile/piclist/commit/3e17647))
* **custom:** update wechat ([2c1f40a](https://github.com/Kuingsmile/piclist/commit/2c1f40a))
* **custom:** update wechat group ([dcf5121](https://github.com/Kuingsmile/piclist/commit/dcf5121))



## :tada: 2.7.4 (2024-02-25)


### :sparkles: Features

* **custom:** add new set item to open config file path ([4be82e0](https://github.com/Kuingsmile/piclist/commit/4be82e0))


### :bug: Bug Fixes

* **custom:** fix buildin s3 config item bug ([914ec15](https://github.com/Kuingsmile/piclist/commit/914ec15))
* **custom:** fix config import name error ([4c70946](https://github.com/Kuingsmile/piclist/commit/4c70946))
* **custom:** fix typo ([d3fdfca](https://github.com/Kuingsmile/piclist/commit/d3fdfca))
* **custom:** optimize github remote delete ([0767fbc](https://github.com/Kuingsmile/piclist/commit/0767fbc)), closes [#158](https://github.com/Kuingsmile/piclist/issues/158)


### :pencil: Documentation

* **custom:** update chagelog ([3fc3f92](https://github.com/Kuingsmile/piclist/commit/3fc3f92))
* **custom:** update docs for docker usage ([21cc115](https://github.com/Kuingsmile/piclist/commit/21cc115))
* **custom:** update wechat group info ([faeeed7](https://github.com/Kuingsmile/piclist/commit/faeeed7))



## :tada: 2.7.3 (2024-01-30)


### :sparkles: Features

* **custom:** support picbed name click to config page ([48cfaab](https://github.com/Kuingsmile/piclist/commit/48cfaab))


### :bug: Bug Fixes

* **custom:** fix format convert bug ([ea82600](https://github.com/Kuingsmile/piclist/commit/ea82600))


### :pencil: Documentation

* **custom:** add wechat group ([d87a014](https://github.com/Kuingsmile/piclist/commit/d87a014))
* **custom:** update changelog ([3c9f13a](https://github.com/Kuingsmile/piclist/commit/3c9f13a))



## :tada: 2.7.2 (2024-01-23)


### :sparkles: Features

* **custom:** add build-in aws s3 support, add endpoint for upyun ([efc6a16](https://github.com/Kuingsmile/piclist/commit/efc6a16)), closes [#143](https://github.com/Kuingsmile/piclist/issues/143) [#134](https://github.com/Kuingsmile/piclist/issues/134)
* **custom:** add new area support for qiniu cloud ([89fc032](https://github.com/Kuingsmile/piclist/commit/89fc032))
* **custom:** manage page auto import support build-in s3 ([48ec494](https://github.com/Kuingsmile/piclist/commit/48ec494))
* **custom:** support build-in s3 remote delete ([d1e2792](https://github.com/Kuingsmile/piclist/commit/d1e2792))


### :bug: Bug Fixes

* **custom:** fix gallery copy bug of aws-s3 ([0e81ccd](https://github.com/Kuingsmile/piclist/commit/0e81ccd))
* **custom:** fix s3 remote delete bug when url is modified locally ([58248bc](https://github.com/Kuingsmile/piclist/commit/58248bc))
* **custom:** update formatConvertObj to use JSON.stringify ([719e74f](https://github.com/Kuingsmile/piclist/commit/719e74f))


### :pencil: Documentation

* **custom:** update FAQ ([c6dc1ea](https://github.com/Kuingsmile/piclist/commit/c6dc1ea))
* **custom:** update version changelog ([9e69702](https://github.com/Kuingsmile/piclist/commit/9e69702))



## :tada: 2.7.1 (2024-01-15)


### :sparkles: Features

* **custom:** add manual page open setting ([e4f957d](https://github.com/Kuingsmile/piclist/commit/e4f957d))
* **custom:** add new option to open download page when new version available ([bbbfbda](https://github.com/Kuingsmile/piclist/commit/bbbfbda)), closes [#128](https://github.com/Kuingsmile/piclist/issues/128)
* **custom:** add options setting for webdav ([2dde06d](https://github.com/Kuingsmile/piclist/commit/2dde06d)), closes [#131](https://github.com/Kuingsmile/piclist/issues/131)
* **custom:** add support for lskypro uploader ([531b387](https://github.com/Kuingsmile/piclist/commit/531b387))
* **custom:** enable mozJPEG encoder by default ([98abeaa](https://github.com/Kuingsmile/piclist/commit/98abeaa))
* **custom:** manual url will be based on lanaguage setting ([9338fc6](https://github.com/Kuingsmile/piclist/commit/9338fc6))
* **custom:** support build-in lsky sync delete ([4c03260](https://github.com/Kuingsmile/piclist/commit/4c03260))
* **custom:** support specific format option for image conversion ([9083a1c](https://github.com/Kuingsmile/piclist/commit/9083a1c)), closes [#124](https://github.com/Kuingsmile/piclist/issues/124)


### :bug: Bug Fixes

* **custom:** fix i18n error ([2a8c435](https://github.com/Kuingsmile/piclist/commit/2a8c435))
* **custom:** fix sftp upload error when file name is the same ([269a7bf](https://github.com/Kuingsmile/piclist/commit/269a7bf)), closes [#129](https://github.com/Kuingsmile/piclist/issues/129)


### :pencil: Documentation

* **custom:** update docs ([7055f5b](https://github.com/Kuingsmile/piclist/commit/7055f5b))
* **custom:** update FAQ ([fc0ac6c](https://github.com/Kuingsmile/piclist/commit/fc0ac6c))
* **custom:** update new version changelog ([3e09dc4](https://github.com/Kuingsmile/piclist/commit/3e09dc4))



# :tada: 2.7.0 (2023-12-28)


### :sparkles: Features

* **custom:** add delete configuration confirm check ([5fb756c](https://github.com/Kuingsmile/piclist/commit/5fb756c))
* **custom:** add more log file quick open item ([1884dba](https://github.com/Kuingsmile/piclist/commit/1884dba))
* **custom:** add preview support for more types of text file ([2c46dca](https://github.com/Kuingsmile/piclist/commit/2c46dca))
* **custom:** optimize display of manage page ([8306013](https://github.com/Kuingsmile/piclist/commit/8306013))
* **custom:** remove sponsor from menu ([28e6f47](https://github.com/Kuingsmile/piclist/commit/28e6f47))


### :bug: Bug Fixes

* **custom:** exclude svg file from remove exif step ([f1084e5](https://github.com/Kuingsmile/piclist/commit/f1084e5)), closes [#123](https://github.com/Kuingsmile/piclist/issues/123)
* **custom:** fix chinease char encode error ([1fbd7a7](https://github.com/Kuingsmile/piclist/commit/1fbd7a7))
* **custom:** fix tooltip disabled state in login.vue ([99ab80f](https://github.com/Kuingsmile/piclist/commit/99ab80f))
* **custom:** hide rename button if not supported ([e99f789](https://github.com/Kuingsmile/piclist/commit/e99f789)), closes [#122](https://github.com/Kuingsmile/piclist/issues/122)


### :pencil: Documentation

* **custom:** update docs ([c060261](https://github.com/Kuingsmile/piclist/commit/c060261))
* **custom:** update docs ([d0df3ec](https://github.com/Kuingsmile/piclist/commit/d0df3ec))
* **custom:** update version log ([157d0ff](https://github.com/Kuingsmile/piclist/commit/157d0ff))


### :package: Chore

* **custom:** remove usused files ([a7b7d94](https://github.com/Kuingsmile/piclist/commit/a7b7d94))



## :tada: 2.6.8 (2023-12-08)


### :bug: Bug Fixes

* **custom:** fix gallery page url copy bug ([3063612](https://github.com/Kuingsmile/piclist/commit/3063612))
* **custom:** fix log record of uploader ([f901811](https://github.com/Kuingsmile/piclist/commit/f901811))


### :pencil: Documentation

* **custom:** add support for docker ([2de1a1f](https://github.com/Kuingsmile/piclist/commit/2de1a1f)), closes [#118](https://github.com/Kuingsmile/piclist/issues/118)
* **custom:** update change log ([29dc103](https://github.com/Kuingsmile/piclist/commit/29dc103))


### :package: Chore

* **custom:** update issue template ([1bd7df3](https://github.com/Kuingsmile/piclist/commit/1bd7df3))
* **custom:** update workflow file ([c29d40b](https://github.com/Kuingsmile/piclist/commit/c29d40b))



## :tada: 2.6.7 (2023-11-17)


### :sparkles: Features

* **custom:** add new config field temp dir path ([e968a65](https://github.com/Kuingsmile/piclist/commit/e968a65)), closes [#112](https://github.com/Kuingsmile/piclist/issues/112)


### :bug: Bug Fixes

* **custom:** fix delete event error in server api ([5658ce6](https://github.com/Kuingsmile/piclist/commit/5658ce6))


### :pencil: Documentation

* **custom:** add docs for upload service using piclist due to a potential typora bug ([02dc71b](https://github.com/Kuingsmile/piclist/commit/02dc71b))
* **custom:** update docs ([c897c23](https://github.com/Kuingsmile/piclist/commit/c897c23))



## :tada: 2.6.6 (2023-10-31)


### :sparkles: Features

* **custom:** image format convert will be skipped according to raw format ([9ad13d4](https://github.com/Kuingsmile/piclist/commit/9ad13d4)), closes [#109](https://github.com/Kuingsmile/piclist/issues/109)
* **custom:** optimize detele function for aws s3 ([b7b86b2](https://github.com/Kuingsmile/piclist/commit/b7b86b2))
* **custom:** support gitea for setting file sync ([95f1035](https://github.com/Kuingsmile/piclist/commit/95f1035))


### :bug: Bug Fixes

* **custom:** fix sandbox error under dev mode ([2dc96f6](https://github.com/Kuingsmile/piclist/commit/2dc96f6))


### :pencil: Documentation

* **custom:** update docs ([f0f696a](https://github.com/Kuingsmile/piclist/commit/f0f696a))



## :tada: 2.6.5 (2023-10-18)


### :sparkles: Features

* **custom:** remove sensitive info in reponse field ([d9f25ac](https://github.com/Kuingsmile/piclist/commit/d9f25ac))
* **custom:** upload api now return encrypted full result ([0189715](https://github.com/Kuingsmile/piclist/commit/0189715))


### :bug: Bug Fixes

* **custom:** fix an issue working with watt toolkit of github picbed ([10ec712](https://github.com/Kuingsmile/piclist/commit/10ec712)), closes [#106](https://github.com/Kuingsmile/piclist/issues/106)
* **custom:** fix upload error when filename contains nested path of webdav sftp and local ([92284ac](https://github.com/Kuingsmile/piclist/commit/92284ac))


### :pencil: Documentation

* **custom:** update docs ([65cfe6e](https://github.com/Kuingsmile/piclist/commit/65cfe6e))



## :tada: 2.6.4 (2023-10-14)


### :sparkles: Features

* add piclist itself as a picbed ([9f49fc0](https://github.com/Kuingsmile/piclist/commit/9f49fc0))
* **custom:** add tk analytic ([e8ea905](https://github.com/Kuingsmile/piclist/commit/e8ea905))


### :bug: Bug Fixes

* **custom:** fix bump version error ([6f8e4e1](https://github.com/Kuingsmile/piclist/commit/6f8e4e1))
* fix font file download logic ([32de515](https://github.com/Kuingsmile/piclist/commit/32de515))
* fix macos right click menu file bug ([75601e7](https://github.com/Kuingsmile/piclist/commit/75601e7))
* fix manage config file sync bug ([47b61e6](https://github.com/Kuingsmile/piclist/commit/47b61e6))


### :pencil: Documentation

* **custom:** update docs ([d1780f2](https://github.com/Kuingsmile/piclist/commit/d1780f2))


### :package: Chore

* **custom:** migrate to node-bump-version ([567af45](https://github.com/Kuingsmile/piclist/commit/567af45))



## :tada: 2.6.3 (2023-10-10)


### :sparkles: Features

* add authoration key for built-in server ([06c518d](https://github.com/Kuingsmile/piclist/commit/06c518d))
* build-in server support formdata now ([615cbc5](https://github.com/Kuingsmile/piclist/commit/615cbc5)), closes [#103](https://github.com/Kuingsmile/piclist/issues/103)
* built-in server will listen to 0.0.0.0 other than 127.0.0.1 ([54d289c](https://github.com/Kuingsmile/piclist/commit/54d289c))


### :bug: Bug Fixes

* fix an issue of watermark ([64952e1](https://github.com/Kuingsmile/piclist/commit/64952e1)), closes [#102](https://github.com/Kuingsmile/piclist/issues/102)
* fix local path picbed upload error ([392e178](https://github.com/Kuingsmile/piclist/commit/392e178))
* fix upload api copy error after changing to 0.0.0.0 ([7e40808](https://github.com/Kuingsmile/piclist/commit/7e40808))


### :pencil: Documentation

* update docs ([573265c](https://github.com/Kuingsmile/piclist/commit/573265c))



## :tada: 2.6.2 (2023-09-30)


### :sparkles: Features

* optimize filename display in gallery page ([0abfeff](https://github.com/Kuingsmile/piclist/commit/0abfeff))
* update dialog will show change log now ([ef1812a](https://github.com/Kuingsmile/piclist/commit/ef1812a))


### :bug: Bug Fixes

* fix sftp delete error when the user don't have ssh permission ([819dfbb](https://github.com/Kuingsmile/piclist/commit/819dfbb)), closes [#100](https://github.com/Kuingsmile/piclist/issues/100)
* fix type error caused by fast-xml-parser ([0f100e5](https://github.com/Kuingsmile/piclist/commit/0f100e5))


### :pencil: Documentation

* update changelog ([d3ac2c5](https://github.com/Kuingsmile/piclist/commit/d3ac2c5))



## :tada: 2.6.1 (2023-09-13)


### :sparkles: Features

* gif will be converted to animated webp now ([09a636f](https://github.com/Kuingsmile/PicList/commit/09a636f))
* manual page now open in a new window ([b197b32](https://github.com/Kuingsmile/PicList/commit/b197b32))
* webdav picbed now support digest auth ([2e655a4](https://github.com/Kuingsmile/PicList/commit/2e655a4))


### :bug: Bug Fixes

* fix an issue of check box in manage page ([d776600](https://github.com/Kuingsmile/PicList/commit/d776600))



# :tada: 2.6.0 (2023-09-11)


### :sparkles: Features

* batch rename in gallery will not modify un-matched files ([079b034](https://github.com/Kuingsmile/PicList/commit/079b034))
* optimize memory use and loading and searching speed of manage page for 30 fold ([fb070e7](https://github.com/Kuingsmile/PicList/commit/fb070e7))
* optimize title text jump action of upload page ([dfb6f76](https://github.com/Kuingsmile/PicList/commit/dfb6f76))


### :zap: Performance Improvements

* fix memory leak of main page ([5392d9e](https://github.com/Kuingsmile/PicList/commit/5392d9e))
* fix memory leak of uoload and setting page ([219cbbb](https://github.com/Kuingsmile/PicList/commit/219cbbb))



## :tada: 2.5.3 (2023-09-07)


### :sparkles: Features

* add telegra.ph picbed support ([dd6bfe6](https://github.com/Kuingsmile/PicList/commit/dd6bfe6))
* add vertically and horizontally flip treat options for image processing ([cb76a34](https://github.com/Kuingsmile/PicList/commit/cb76a34))
* optimize api copy ([08b45bc](https://github.com/Kuingsmile/PicList/commit/08b45bc))
* upload api now support url query picbed and configname ([2fcec70](https://github.com/Kuingsmile/PicList/commit/2fcec70)), closes [#93](https://github.com/Kuingsmile/PicList/issues/93)


### :pencil: Documentation

* update readme ([f9a3f24](https://github.com/Kuingsmile/PicList/commit/f9a3f24))



## :tada: 2.5.2 (2023-09-04)


### :sparkles: Features

* add antileechtoken and expiretime for upyun manage ([ea61614](https://github.com/Kuingsmile/PicList/commit/ea61614))
* add vs-piclist, a vscode plugin works with piclist ([373dfa2](https://github.com/Kuingsmile/PicList/commit/373dfa2))
* update piclist core ([0eb7bac](https://github.com/Kuingsmile/PicList/commit/0eb7bac))


### :bug: Bug Fixes

* fix upload failed error of aliyun upyun and github ([320ac73](https://github.com/Kuingsmile/PicList/commit/320ac73))
* remove circular dependency ([9ef5136](https://github.com/Kuingsmile/PicList/commit/9ef5136))


### :package: Chore

* update readme ([0a02b96](https://github.com/Kuingsmile/PicList/commit/0a02b96))



## :tada: 2.5.1 (2023-08-29)


### :sparkles: Features

* add anti leech token for upyun ([4894f09](https://github.com/Kuingsmile/PicList/commit/4894f09))
* add ts support for upyun ([95faa5b](https://github.com/Kuingsmile/PicList/commit/95faa5b))
* update manage config page reflink ([636596a](https://github.com/Kuingsmile/PicList/commit/636596a))
* using webview to show manual website ([bc7a446](https://github.com/Kuingsmile/PicList/commit/bc7a446))


### :bug: Bug Fixes

* fix an issue where files uploaded to minio using s3 plugin can't be deleted remotely ([80db40b](https://github.com/Kuingsmile/PicList/commit/80db40b))
* fix custom domain error of minio ([0c8ea83](https://github.com/Kuingsmile/PicList/commit/0c8ea83))
* fix ImgurApi.baseUrl  is undefined ([7ada948](https://github.com/Kuingsmile/PicList/commit/7ada948))


### :pencil: Documentation

* add download counts for docs ([3085385](https://github.com/Kuingsmile/PicList/commit/3085385))



# :tada: 2.5.0 (2023-08-23)


### :sparkles: Features

* add cloud delete support for alist v3 plugin ([16bc8ec](https://github.com/Kuingsmile/PicList/commit/16bc8ec))
* add error handling for webdav image preview component ([c36a5b8](https://github.com/Kuingsmile/PicList/commit/c36a5b8))
* add imagelocal component ([9d63799](https://github.com/Kuingsmile/PicList/commit/9d63799))
* add notification for single rename of manage page ([19f2b18](https://github.com/Kuingsmile/PicList/commit/19f2b18))
* add remote delete support for huawei obs and doge cloud ([746360b](https://github.com/Kuingsmile/PicList/commit/746360b))
* add support for dogeCloud manage ([3040f4b](https://github.com/Kuingsmile/PicList/commit/3040f4b)), closes [#73](https://github.com/Kuingsmile/PicList/issues/73)
* add update all plugins ([3e32cbb](https://github.com/Kuingsmile/PicList/commit/3e32cbb))
* add update progress bar and some optimization ([5173488](https://github.com/Kuingsmile/PicList/commit/5173488)), closes [#83](https://github.com/Kuingsmile/PicList/issues/83)
* add webPath for webdav picBed manage ([33b36d6](https://github.com/Kuingsmile/PicList/commit/33b36d6))
* finish the implemention of sftp manage ([c7e81eb](https://github.com/Kuingsmile/PicList/commit/c7e81eb))
* migrate from aws-sdk v2 to v3 ([13852a5](https://github.com/Kuingsmile/PicList/commit/13852a5))
* optimize filename display ([2336483](https://github.com/Kuingsmile/PicList/commit/2336483))
* optimize manage page UI, add new version check for plugin page ([e8189b0](https://github.com/Kuingsmile/PicList/commit/e8189b0))


### :bug: Bug Fixes

* add local path picbed into delete api of http server ([f585bb4](https://github.com/Kuingsmile/PicList/commit/f585bb4))
* file sort order will not changed after force refresh now ([52f0fce](https://github.com/Kuingsmile/PicList/commit/52f0fce))
* fix a bug of webdav image preview component ([f6c9a78](https://github.com/Kuingsmile/PicList/commit/f6c9a78))
* fix an issue related with layout style ([083917e](https://github.com/Kuingsmile/PicList/commit/083917e))
* fix s3 upload task function ([78be49d](https://github.com/Kuingsmile/PicList/commit/78be49d))
* fix some bugs of manage page ([6f40c09](https://github.com/Kuingsmile/PicList/commit/6f40c09))


### :pencil: Documentation

* update documents ([1dcf54f](https://github.com/Kuingsmile/PicList/commit/1dcf54f))
* update FAQ ([562f3c2](https://github.com/Kuingsmile/PicList/commit/562f3c2))


### :package: Chore

* chore work ([837027e](https://github.com/Kuingsmile/PicList/commit/837027e))


### :zap: Performance Improvements

* optimize the performance of main page ([4093a49](https://github.com/Kuingsmile/PicList/commit/4093a49))



## :tada: 1.9.9 (2023-08-01)


### :sparkles: Features

* add new config item to skip resizing small pictures ([e6b80e8](https://github.com/Kuingsmile/PicList/commit/e6b80e8)), closes [#81](https://github.com/Kuingsmile/PicList/issues/81)
* optimize gallery page UI ([3bf4683](https://github.com/Kuingsmile/PicList/commit/3bf4683))
* option sslenabled of webdav is not required now ([530e30c](https://github.com/Kuingsmile/PicList/commit/530e30c))
* support scale images by fixed width or fixed height ([3cc118e](https://github.com/Kuingsmile/PicList/commit/3cc118e)), closes [#81](https://github.com/Kuingsmile/PicList/issues/81)


### :bug: Bug Fixes

* exclude gif picture from image process pipline ([40efb5d](https://github.com/Kuingsmile/PicList/commit/40efb5d)), closes [#76](https://github.com/Kuingsmile/PicList/issues/76)
* fix an issue of url upload and wechat urls ([baf358d](https://github.com/Kuingsmile/PicList/commit/baf358d)), closes [#80](https://github.com/Kuingsmile/PicList/issues/80)
* fix an issue of webdav and file rename ([3e76ba1](https://github.com/Kuingsmile/PicList/commit/3e76ba1)), closes [#79](https://github.com/Kuingsmile/PicList/issues/79)
* modify gallery page UI ([bce6303](https://github.com/Kuingsmile/PicList/commit/bce6303)), closes [#77](https://github.com/Kuingsmile/PicList/issues/77)



## :tada: 1.9.8 (2023-07-20)


### :sparkles: Features

* add a new config item to close upload result notification ([c1698e8](https://github.com/Kuingsmile/PicList/commit/c1698e8)), closes [#74](https://github.com/Kuingsmile/PicList/issues/74)
* add two new config items to control mini window and main window ([2eff772](https://github.com/Kuingsmile/PicList/commit/2eff772))
* pictures uploaded using webdav and local path can be previewed in gallery now ([6a94503](https://github.com/Kuingsmile/PicList/commit/6a94503)), closes [#64](https://github.com/Kuingsmile/PicList/issues/64)


### :bug: Bug Fixes

* fix a bug of file server when the request path is url encoded ([48b13b2](https://github.com/Kuingsmile/PicList/commit/48b13b2))
* fix an issue related with yourls ([58486a3](https://github.com/Kuingsmile/PicList/commit/58486a3)), closes [#72](https://github.com/Kuingsmile/PicList/issues/72)



## :tada: 1.9.7 (2023-07-12)


### :sparkles: Features

* add a new buildin picbed - local pc ([5018ce7](https://github.com/Kuingsmile/PicList/commit/5018ce7))
* add custom short url server ([d4a22f9](https://github.com/Kuingsmile/PicList/commit/d4a22f9)), closes [#69](https://github.com/Kuingsmile/PicList/issues/69) [#69](https://github.com/Kuingsmile/PicList/issues/69)


### :bug: Bug Fixes

* fix gallery page display bugs ([b6f5d9f](https://github.com/Kuingsmile/PicList/commit/b6f5d9f))
* fix url bug of qiniu ([3b3c70a](https://github.com/Kuingsmile/PicList/commit/3b3c70a)), closes [#70](https://github.com/Kuingsmile/PicList/issues/70)


### :pencil: Documentation

* reopen wechat group ([57bf45f](https://github.com/Kuingsmile/PicList/commit/57bf45f))



## :tada: 1.9.6 (2023-06-30)


### :bug: Bug Fixes

* fix an issue which cause upload failed ([db5a2af](https://github.com/Kuingsmile/PicList/commit/db5a2af)), closes [#66](https://github.com/Kuingsmile/PicList/issues/66)



## :tada: 1.9.5 (2023-06-29)


### :sparkles: Features

* optimize image convert for imgur ([38d03fc](https://github.com/Kuingsmile/PicList/commit/38d03fc))


### :bug: Bug Fixes

* remove gif from extension list which can be converted ([b72cdf4](https://github.com/Kuingsmile/PicList/commit/b72cdf4)), closes [#60](https://github.com/Kuingsmile/PicList/issues/60)


### :package: Chore

* add team id ([f6b4806](https://github.com/Kuingsmile/PicList/commit/f6b4806))
* add team id for notarizing app ([749c66e](https://github.com/Kuingsmile/PicList/commit/749c66e))
* add XCODE_TEAM_ID ([0660218](https://github.com/Kuingsmile/PicList/commit/0660218))
* using notarytool instead of altool which will be disabled on 2023.11.01 ([37ea225](https://github.com/Kuingsmile/PicList/commit/37ea225))



## :tada: 1.9.4 (2023-06-11)


### :sparkles: Features

* mini page will not be closed when main page is opened ([8a19ca2](https://github.com/Kuingsmile/PicList/commit/8a19ca2))


### :bug: Bug Fixes

* fix an issue that clipboard listening is not working in windows ([0800456](https://github.com/Kuingsmile/PicList/commit/0800456))
* fix i18n bug ([0c56de5](https://github.com/Kuingsmile/PicList/commit/0c56de5))


### :package: Chore

* add new action script ([917e69a](https://github.com/Kuingsmile/PicList/commit/917e69a))
* fix send email action ([fe0d779](https://github.com/Kuingsmile/PicList/commit/fe0d779))


### :pencil: Documentation

* chage wechat group ([25b845e](https://github.com/Kuingsmile/PicList/commit/25b845e))
* fix wechat id error ([b971f05](https://github.com/Kuingsmile/PicList/commit/b971f05))



## :tada: 1.9.3 (2023-05-23)


### :sparkles: Features

* add addvanced rename feature ([c4b0235](https://github.com/Kuingsmile/PicList/commit/c4b0235))
* add always on top icon on main page ([8f512fe](https://github.com/Kuingsmile/PicList/commit/8f512fe))
* auto close timestamp rename when advanced rename is enabled ([0c6e8d1](https://github.com/Kuingsmile/PicList/commit/0c6e8d1))
* rewrite the layout of the settings page ([5ccb899](https://github.com/Kuingsmile/PicList/commit/5ccb899))


### :bug: Bug Fixes

* fix batch delete bug of gallery page ([86505c1](https://github.com/Kuingsmile/PicList/commit/86505c1)), closes [#54](https://github.com/Kuingsmile/PicList/issues/54)



## :tada: 1.9.2 (2023-05-21)


### :sparkles: Features

* beautify UI ([e733f6c](https://github.com/Kuingsmile/PicList/commit/e733f6c))
* optimize gallery page and plugin page UI ([0c7f49b](https://github.com/Kuingsmile/PicList/commit/0c7f49b))


### :bug: Bug Fixes

* fix config dialog bug of plugin page ([bd9e33c](https://github.com/Kuingsmile/PicList/commit/bd9e33c))
* fixed the issue where bulk copying links was not functioning properly ([f8a886c](https://github.com/Kuingsmile/PicList/commit/f8a886c))


### :zap: Performance Improvements

* remove talkingdata ([d9d2a84](https://github.com/Kuingsmile/PicList/commit/d9d2a84))



## :tada: 1.9.1 (2023-05-11)


### :sparkles: Features

* add webpath for webdav, fix urlEncode bug ([5628901](https://github.com/Kuingsmile/PicList/commit/5628901))


### :pencil: Documentation

* update docs ([80057c8](https://github.com/Kuingsmile/PicList/commit/80057c8))



# :tada: 1.9.0 (2023-05-07)


### :sparkles: Features

* optimize url encode and filename encode ([8d1b817](https://github.com/Kuingsmile/PicList/commit/8d1b817))


### :bug: Bug Fixes

* fix several bugs of manage page and minipage ([5dbac83](https://github.com/Kuingsmile/PicList/commit/5dbac83))



## :tada: 1.8.4 (2023-05-06)


### :sparkles: Features

* support heic convert now ([b23dfd4](https://github.com/Kuingsmile/PicList/commit/b23dfd4))



## :tada: 1.8.3 (2023-05-06)


### :sparkles: Features

* remember last time choosed sort type ([efd9d54](https://github.com/Kuingsmile/PicList/commit/efd9d54))


### :bug: Bug Fixes

* fix config file sync bug ([344088f](https://github.com/Kuingsmile/PicList/commit/344088f))


### :pencil: Documentation

* modify readme ([d8eea9c](https://github.com/Kuingsmile/PicList/commit/d8eea9c))



## :tada: 1.8.2 (2023-05-05)


### :sparkles: Features

* auto import of manage page can be closed now ([ebcfbdf](https://github.com/Kuingsmile/PicList/commit/ebcfbdf))
* sync with picgo 2.4.0 beta 1 ([e8d54fa](https://github.com/Kuingsmile/PicList/commit/e8d54fa))


### :bug: Bug Fixes

* fix configure files sync bug ([a1981ab](https://github.com/Kuingsmile/PicList/commit/a1981ab))



## :tada: 1.8.1 (2023-05-02)


### :sparkles: Features

* url encode in manage page ([9fa989e](https://github.com/Kuingsmile/PicList/commit/9fa989e))


### :pencil: Documentation

* update Features ([b97f79b](https://github.com/Kuingsmile/PicList/commit/b97f79b))



# :tada: 1.8.0 (2023-05-02)


### :sparkles: Features

* add config sync module ([ab4e31f](https://github.com/Kuingsmile/PicList/commit/ab4e31f))
* add interval for sync setting ([7150bf3](https://github.com/Kuingsmile/PicList/commit/7150bf3))



## :tada: 1.7.1 (2023-04-18)


### :sparkles: Features

* add delete local file after uploading, fix compatibility with auto-delete ([6b49198](https://github.com/Kuingsmile/PicList/commit/6b49198)), closes [#40](https://github.com/Kuingsmile/PicList/issues/40)
* support imgur auth upload and delete ([d5f7121](https://github.com/Kuingsmile/PicList/commit/d5f7121))
* support short url now ([d554581](https://github.com/Kuingsmile/PicList/commit/d554581))


### :bug: Bug Fixes

* fix copy link bug ([72c9374](https://github.com/Kuingsmile/PicList/commit/72c9374))
* fix tray image after drag ([22f8aa8](https://github.com/Kuingsmile/PicList/commit/22f8aa8))
* sync with picgo, suppress epiep error ([dc1458f](https://github.com/Kuingsmile/PicList/commit/dc1458f))


### :package: Chore

* fix markdown format err ([19e341a](https://github.com/Kuingsmile/PicList/commit/19e341a))


### :pencil: Documentation

* update docs ([15d34ac](https://github.com/Kuingsmile/PicList/commit/15d34ac))
* update typora 1.6.0-dev support ([34997f5](https://github.com/Kuingsmile/PicList/commit/34997f5))


### :zap: Performance Improvements

* optimize imgur album list speed ([6c5fdf1](https://github.com/Kuingsmile/PicList/commit/6c5fdf1))
* remove duplicate check of new version, refactor getLatestVersion func ([ef917ce](https://github.com/Kuingsmile/PicList/commit/ef917ce))



# :tada: 1.7.0 (2023-04-12)


### :sparkles: Features

* add clipbord listening menu for mini page ([04d6705](https://github.com/Kuingsmile/PicList/commit/04d6705))


### :bug: Bug Fixes

* fix macos traypage bug ([b20c6d7](https://github.com/Kuingsmile/PicList/commit/b20c6d7))
* mac shortcut bug ([9305293](https://github.com/Kuingsmile/PicList/commit/9305293))


### :package: Chore

* add sha256 calculate script for macos build ([0bf9e91](https://github.com/Kuingsmile/PicList/commit/0bf9e91))
* add sha256 command ([ccafb2d](https://github.com/Kuingsmile/PicList/commit/ccafb2d))



## :tada: 1.6.2 (2023-04-11)


### :sparkles: Features

* add check to avoid hide dock and tray at the same time ([8421925](https://github.com/Kuingsmile/PicList/commit/8421925))
* add config import for picbed setting ([1b15ccb](https://github.com/Kuingsmile/PicList/commit/1b15ccb))
* add config item to hide dock, only for macos ([0466fa7](https://github.com/Kuingsmile/PicList/commit/0466fa7))
* add url encode setting ([8c7c3b2](https://github.com/Kuingsmile/PicList/commit/8c7c3b2))
* automatically upload  when clipboard changes ([3c3e7cd](https://github.com/Kuingsmile/PicList/commit/3c3e7cd)), closes [#35](https://github.com/Kuingsmile/PicList/issues/35)
* on macos, tray icon can be hidden now ([4043dbf](https://github.com/Kuingsmile/PicList/commit/4043dbf))


### :bug: Bug Fixes

* fix repeated upload bug when listening clipboard ([6c18bcb](https://github.com/Kuingsmile/PicList/commit/6c18bcb))
* fix some bugs ([7e0991d](https://github.com/Kuingsmile/PicList/commit/7e0991d))
* hide dock setting for non-darwin os ([fe8112b](https://github.com/Kuingsmile/PicList/commit/fe8112b))


### :package: Chore

* modify link generate script ([9915526](https://github.com/Kuingsmile/PicList/commit/9915526))
* remove unusable console.log ([dce26ff](https://github.com/Kuingsmile/PicList/commit/dce26ff))


### :zap: Performance Improvements

* stop clipboard listening when app quit ([993d2ac](https://github.com/Kuingsmile/PicList/commit/993d2ac))


### :pencil: Documentation

* add homebrew install describe ([350e6a3](https://github.com/Kuingsmile/PicList/commit/350e6a3))



## :tada: 1.6.1 (2023-04-08)


### :bug: Bug Fixes

* fix bug that traypage copy link func not work ([acf6609](https://github.com/Kuingsmile/PicList/commit/acf6609)), closes [#32](https://github.com/Kuingsmile/PicList/issues/32)
* fix tcyun delete bug ([37dfe49](https://github.com/Kuingsmile/PicList/commit/37dfe49))


### :pencil: Documentation

* update FAQ ([d259a01](https://github.com/Kuingsmile/PicList/commit/d259a01))
* update README ([4770fcd](https://github.com/Kuingsmile/PicList/commit/4770fcd))



# :tada: 1.6.0 (2023-04-06)


### :sparkles: Features

* add batch rename , sort and more search options for gallery ([38e48df](https://github.com/Kuingsmile/PicList/commit/38e48df))
* add dock menu and appbar menu ([19e1191](https://github.com/Kuingsmile/PicList/commit/19e1191))
* support auto update now ([e39cac9](https://github.com/Kuingsmile/PicList/commit/e39cac9))
* users can set start mode now, mini window position will be remembered ([76c0cfb](https://github.com/Kuingsmile/PicList/commit/76c0cfb))


### :bug: Bug Fixes

* fix linux build bug caused by sharp ([1dc70e6](https://github.com/Kuingsmile/PicList/commit/1dc70e6)), closes [#29](https://github.com/Kuingsmile/PicList/issues/29)


### :package: Chore

* change macos icon files ([107e8ae](https://github.com/Kuingsmile/PicList/commit/107e8ae))
* modify icon size ([ca950db](https://github.com/Kuingsmile/PicList/commit/ca950db))


### :pencil: Documentation

* update FAQ ([a05fbf6](https://github.com/Kuingsmile/PicList/commit/a05fbf6))



## :tada: 1.5.3 (2023-03-29)


### :bug: Bug Fixes

* fix aliyun upload bug ([ef018ff](https://github.com/Kuingsmile/PicList/commit/ef018ff))


### :pencil: Documentation

* remove from mac app store, and add describe for refund ([1aa133f](https://github.com/Kuingsmile/PicList/commit/1aa133f))



## :tada: 1.5.2 (2023-03-28)


### :sparkles: Features

* add /delete route for build in http server ([9e8ae93](https://github.com/Kuingsmile/PicList/commit/9e8ae93))


### :bug: Bug Fixes

* fix url encode bug when filename contains special chars ([a736190](https://github.com/Kuingsmile/PicList/commit/a736190))



## :tada: 1.5.1 (2023-03-24)


### :sparkles: Features

* optimize UI, rewrite some css settings ([f47d273](https://github.com/Kuingsmile/PicList/commit/f47d273))
* picbeds config can be reseted to empty now ([086b287](https://github.com/Kuingsmile/PicList/commit/086b287))


### :bug: Bug Fixes

* fix backgroud color mismatch problem on MacOS ([f0daf97](https://github.com/Kuingsmile/PicList/commit/f0daf97))



# :tada: 1.5.0 (2023-03-20)


### :sparkles: Features

* click picbed name can link to login page now, add some i18n key ([d725e71](https://github.com/Kuingsmile/PicList/commit/d725e71))
* click the picbed name at upload page will route to config page now ([016075e](https://github.com/Kuingsmile/PicList/commit/016075e))
* complete i18n support for manage func ([a473e25](https://github.com/Kuingsmile/PicList/commit/a473e25))
* i18n of new bucket config ([67fe85e](https://github.com/Kuingsmile/PicList/commit/67fe85e))
* users can customize mini window icon now ([8feb30a](https://github.com/Kuingsmile/PicList/commit/8feb30a))



## :tada: 1.4.3 (2023-03-14)


### :bug: Bug Fixes

* downgrade element-plus , fix picbed setting bug ([d2b048f](https://github.com/Kuingsmile/PicList/commit/d2b048f))
* fix webdav path error when setting to root dir ([1371e95](https://github.com/Kuingsmile/PicList/commit/1371e95))


### :pencil: Documentation

* picList is available at Mac App Store ! ([4613aa3](https://github.com/Kuingsmile/PicList/commit/4613aa3))



## :tada: 1.4.2 (2023-03-09)


### :sparkles: Features

* update piclist-core, reduce package size ([c88dd1d](https://github.com/Kuingsmile/PicList/commit/c88dd1d))


### :bug: Bug Fixes

* fix aliasArray bug ([b027a73](https://github.com/Kuingsmile/PicList/commit/b027a73))
* fix config name validate rule ([f715233](https://github.com/Kuingsmile/PicList/commit/f715233))
* fix sharp build error on MacOS M1 chip ([1240afa](https://github.com/Kuingsmile/PicList/commit/1240afa))


### :package: Chore

* add mas.yml ([198157d](https://github.com/Kuingsmile/PicList/commit/198157d))
* fix main.yml syntax error ([27b92d8](https://github.com/Kuingsmile/PicList/commit/27b92d8))



## :tada: 1.4.1 (2023-03-07)


### :bug: Bug Fixes

* fix config ([040ad5f](https://github.com/Kuingsmile/PicList/commit/040ad5f))
* fix picbed config page scroll bug ([d515cc5](https://github.com/Kuingsmile/PicList/commit/d515cc5))
* mac.yml ([def9502](https://github.com/Kuingsmile/PicList/commit/def9502))


### :package: Chore

* add app sign and for mac, add win ([ab48363](https://github.com/Kuingsmile/PicList/commit/ab48363))
* fix mac.yml ([4a9d646](https://github.com/Kuingsmile/PicList/commit/4a9d646))
* mac auto build test ([ed74764](https://github.com/Kuingsmile/PicList/commit/ed74764))
* mac build test ([bc2749e](https://github.com/Kuingsmile/PicList/commit/bc2749e))
* macos code signing test ([4915290](https://github.com/Kuingsmile/PicList/commit/4915290))
* update mac autoflow ([f4d313f](https://github.com/Kuingsmile/PicList/commit/f4d313f))
* update mac.yml ([b3d8e4d](https://github.com/Kuingsmile/PicList/commit/b3d8e4d))


### :pencil: Documentation

* update README.md ([a2ffd4f](https://github.com/Kuingsmile/PicList/commit/a2ffd4f))



# :tada: 1.4.0 (2023-03-04)


### :sparkles: Features

* add buildin watermark process and image resize/compress/rotate/convert feature ([da42bb4](https://github.com/Kuingsmile/PicList/commit/da42bb4))



## :tada: 1.3.1 (2023-03-02)


### :sparkles: Features

* add {atuo} for rename placholders, represent for auto increment number ([d6df9bc](https://github.com/Kuingsmile/PicList/commit/d6df9bc)), closes [#14](https://github.com/Kuingsmile/PicList/issues/14)
* add file batch rename, and support placeholder now ([327a7ac](https://github.com/Kuingsmile/PicList/commit/327a7ac)), closes [#14](https://github.com/Kuingsmile/PicList/issues/14)
* now prompts if there are duplicate file names ([8ba46d9](https://github.com/Kuingsmile/PicList/commit/8ba46d9))



# :tada: 1.3.0 (2023-02-27)


### :sparkles: Features

* downloaded file or folder can keey folder structure now ([1e9c87d](https://github.com/Kuingsmile/PicList/commit/1e9c87d))
* folder structure can be keeped when uploading folders ([750ea58](https://github.com/Kuingsmile/PicList/commit/750ea58))


### :bug: Bug Fixes

* optimized software UI ([d6ce555](https://github.com/Kuingsmile/PicList/commit/d6ce555)), closes [#12](https://github.com/Kuingsmile/PicList/issues/12)



## :tada: 1.2.2 (2023-02-24)


### :sparkles: Features

* add grid view for file explorer ([69e1b48](https://github.com/Kuingsmile/PicList/commit/69e1b48))



## :tada: 1.2.1 (2023-02-23)


### :sparkles: Features

* add picbed config name in upload page ([0a31143](https://github.com/Kuingsmile/PicList/commit/0a31143))
* configs of picBeds can be auto imported to manage config now ([be68f0f](https://github.com/Kuingsmile/PicList/commit/be68f0f))
* picture upload support webdav now ([1dacd3c](https://github.com/Kuingsmile/PicList/commit/1dacd3c))



# :tada: 1.2.0 (2023-02-22)


### :sparkles: Features

* add concurrency limit for download ([8440b75](https://github.com/Kuingsmile/PicList/commit/8440b75))
* add video,text file and markdown file preview ([b3ce9b9](https://github.com/Kuingsmile/PicList/commit/b3ce9b9))



## :tada: 1.1.1 (2023-02-21)


### :bug: Bug Fixes

* fix auto link copy funtion failure bug when using custom format ([9c96870](https://github.com/Kuingsmile/PicList/commit/9c96870))



# :tada: 1.1.0 (2023-02-20)


### :sparkles: Features

* s3-compatible storage is supported now ([176bdac](https://github.com/Kuingsmile/PicList/commit/176bdac))


### :bug: Bug Fixes

* fix S3 deletion endpoint parse bug ([7f7f400](https://github.com/Kuingsmile/PicList/commit/7f7f400))


### :pencil: Documentation

* update README.md ([0263351](https://github.com/Kuingsmile/PicList/commit/0263351))



## :tada: 1.0.2 (2023-02-17)


### :sparkles: Features

* album remote deletion now Support picgo-plugin-s3 ([21e870d](https://github.com/Kuingsmile/PicList/commit/21e870d))


### :bug: Bug Fixes

* fix qiniu file modified time error ([681da4a](https://github.com/Kuingsmile/PicList/commit/681da4a))


### :pencil: Documentation

* update README.md ([23652d9](https://github.com/Kuingsmile/PicList/commit/23652d9))
* update README.md ([0488ad3](https://github.com/Kuingsmile/PicList/commit/0488ad3))



## :tada: 1.0.1 (2023-02-17)


### :bug: Bug Fixes

* fix proxy setting bug ([22bee0b](https://github.com/Kuingsmile/PicList/commit/22bee0b)), closes [#1](https://github.com/Kuingsmile/PicList/issues/1)



# :tada: 1.0.0 (2023-02-15)


### :sparkles: Features

* first version of PicList ([efeadb8](https://github.com/Kuingsmile/PicList/commit/efeadb8))


### :bug: Bug Fixes

* add new tray icon for macOS dark-mode ([c5adf3b](https://github.com/Kuingsmile/PicList/commit/c5adf3b)), closes [#267](https://github.com/Kuingsmile/PicList/issues/267)
* add plugin install failed notice ([b05139f](https://github.com/Kuingsmile/PicList/commit/b05139f))
* auto-copy option && copy style ([b6e3adb](https://github.com/Kuingsmile/PicList/commit/b6e3adb))
* beforeOpen handler in windows ([cd30a6c](https://github.com/Kuingsmile/PicList/commit/cd30a6c))
* beta version update bug ([18ad542](https://github.com/Kuingsmile/PicList/commit/18ad542))
* bug of gallery db for plugin ([96a63ea](https://github.com/Kuingsmile/PicList/commit/96a63ea))
* build error ([1db84a2](https://github.com/Kuingsmile/PicList/commit/1db84a2))
* busApi event register first && emit later ([e1a0cbb](https://github.com/Kuingsmile/PicList/commit/e1a0cbb))
* change decodeURI -> decodeURIComponent & encode also ([7677f1e](https://github.com/Kuingsmile/PicList/commit/7677f1e))
* choose default picBed failure ([21d3942](https://github.com/Kuingsmile/PicList/commit/21d3942)), closes [#537](https://github.com/Kuingsmile/PicList/issues/537)
* confused port number auto increasing when opening a new PicGo app ([cd70a1a](https://github.com/Kuingsmile/PicList/commit/cd70a1a))
* correct inputbox value && remove listener ([32334e9](https://github.com/Kuingsmile/PicList/commit/32334e9))
* **db:** fix some db bugs ([d3bb5ca](https://github.com/Kuingsmile/PicList/commit/d3bb5ca)), closes [#873](https://github.com/Kuingsmile/PicList/issues/873) [#806](https://github.com/Kuingsmile/PicList/issues/806)
* decrease title-bar z-index when config-form dialog shows ([f2750e1](https://github.com/Kuingsmile/PicList/commit/f2750e1))
* default github placeholder ([51d80a6](https://github.com/Kuingsmile/PicList/commit/51d80a6))
* default picBed using picBed.uploader instead of picBed.current ([0a986c8](https://github.com/Kuingsmile/PicList/commit/0a986c8))
* dev error with install vue-devtools ([a657c51](https://github.com/Kuingsmile/PicList/commit/a657c51)), closes [#653](https://github.com/Kuingsmile/PicList/issues/653) [#658](https://github.com/Kuingsmile/PicList/issues/658)
* disable plugin need reload app ([a1b70b4](https://github.com/Kuingsmile/PicList/commit/a1b70b4))
* disabled plugin won't be shown in plugin page ([33fdb16](https://github.com/Kuingsmile/PicList/commit/33fdb16))
* electron builder actions bug ([5dd6e72](https://github.com/Kuingsmile/PicList/commit/5dd6e72))
* enable plugin should reload ([49e5f34](https://github.com/Kuingsmile/PicList/commit/49e5f34)), closes [#659](https://github.com/Kuingsmile/PicList/issues/659)
* encoding the result of picgo-server ([db71139](https://github.com/Kuingsmile/PicList/commit/db71139))
* enum type error ([4e3fa28](https://github.com/Kuingsmile/PicList/commit/4e3fa28))
* fix analytics value ([06d40ef](https://github.com/Kuingsmile/PicList/commit/06d40ef))
* fix mini-page can't upload image from dragging browser image ([6bcd019](https://github.com/Kuingsmile/PicList/commit/6bcd019)), closes [#822](https://github.com/Kuingsmile/PicList/issues/822)
* gallery db bug ([f1eb7f4](https://github.com/Kuingsmile/PicList/commit/f1eb7f4))
* **gallery:** can't copy gallery pics link ([8d861be](https://github.com/Kuingsmile/PicList/commit/8d861be)), closes [#901](https://github.com/Kuingsmile/PicList/issues/901)
* give a hint when node.js is not installed ([7e86618](https://github.com/Kuingsmile/PicList/commit/7e86618))
* handle empty request-body ([81e6acb](https://github.com/Kuingsmile/PicList/commit/81e6acb))
* handleUploaderConfig should be placed in main/utils ([fc897ce](https://github.com/Kuingsmile/PicList/commit/fc897ce))
* i18n bug ([911e34e](https://github.com/Kuingsmile/PicList/commit/911e34e))
* initialize db bugs ([5f87018](https://github.com/Kuingsmile/PicList/commit/5f87018))
* launch error in new structrue ([bc8e641](https://github.com/Kuingsmile/PicList/commit/bc8e641))
* linux github actions workflow bug ([5cb8151](https://github.com/Kuingsmile/PicList/commit/5cb8151))
* log-level filter bug ([4e02244](https://github.com/Kuingsmile/PicList/commit/4e02244)), closes [#237](https://github.com/Kuingsmile/PicList/issues/237)
* log-level's reset value from 'all' -> ['all'] ([3c6b329](https://github.com/Kuingsmile/PicList/commit/3c6b329)), closes [#240](https://github.com/Kuingsmile/PicList/issues/240) [#237](https://github.com/Kuingsmile/PicList/issues/237)
* macos clipboard image can't show on tray page ([20e38f4](https://github.com/Kuingsmile/PicList/commit/20e38f4)), closes [#961](https://github.com/Kuingsmile/PicList/issues/961)
* macOS tray icon background color bug ([9791ff2](https://github.com/Kuingsmile/PicList/commit/9791ff2)), closes [#970](https://github.com/Kuingsmile/PicList/issues/970)
* mini window drag bug ([34b3656](https://github.com/Kuingsmile/PicList/commit/34b3656))
* mini window hidden bug in linux ([466dbec](https://github.com/Kuingsmile/PicList/commit/466dbec)), closes [#239](https://github.com/Kuingsmile/PicList/issues/239)
* mini window not always on top after reopen ([c79a286](https://github.com/Kuingsmile/PicList/commit/c79a286))
* miniWindow minimize bug ([5f2b7c7](https://github.com/Kuingsmile/PicList/commit/5f2b7c7))
* multiple uploading in the same time will cause output conflict ([06b67e5](https://github.com/Kuingsmile/PicList/commit/06b67e5)), closes [#666](https://github.com/Kuingsmile/PicList/issues/666)
* multiple uploading in the same time will cause rename failed ([12cecc2](https://github.com/Kuingsmile/PicList/commit/12cecc2))
* notification freeze the main-process after uploading with clipboard ([3a50315](https://github.com/Kuingsmile/PicList/commit/3a50315)), closes [#824](https://github.com/Kuingsmile/PicList/issues/824)
* nsis script ([44f5fbb](https://github.com/Kuingsmile/PicList/commit/44f5fbb)), closes [#1019](https://github.com/Kuingsmile/PicList/issues/1019)
* paste url encoding bug ([59d3eba](https://github.com/Kuingsmile/PicList/commit/59d3eba)), closes [#454](https://github.com/Kuingsmile/PicList/issues/454)
* picgo-server upload clipboard file's result bug ([4ebd76f](https://github.com/Kuingsmile/PicList/commit/4ebd76f))
* picgo.log path error ([6b6ae27](https://github.com/Kuingsmile/PicList/commit/6b6ae27)), closes [#819](https://github.com/Kuingsmile/PicList/issues/819)
* plugin config can't save ([09e4e82](https://github.com/Kuingsmile/PicList/commit/09e4e82)), closes [#943](https://github.com/Kuingsmile/PicList/issues/943)
* plugin config-form && default plugin logo ([514fc40](https://github.com/Kuingsmile/PicList/commit/514fc40))
* qiniu area option from select group -> input ([c64959a](https://github.com/Kuingsmile/PicList/commit/c64959a)), closes [#230](https://github.com/Kuingsmile/PicList/issues/230)
* release script ([b4f10c6](https://github.com/Kuingsmile/PicList/commit/b4f10c6))
* releaseUrl may can't get latest version ([ee46ab1](https://github.com/Kuingsmile/PicList/commit/ee46ab1))
* removeById handler error ([c4f0a30](https://github.com/Kuingsmile/PicList/commit/c4f0a30)), closes [#382](https://github.com/Kuingsmile/PicList/issues/382)
* rename page not work ([29a55ed](https://github.com/Kuingsmile/PicList/commit/29a55ed))
* right-click menu upload fails with PicGo open ([96cdfea](https://github.com/Kuingsmile/PicList/commit/96cdfea)), closes [#415](https://github.com/Kuingsmile/PicList/issues/415)
* save debug mode && PICGO_ENV into config file ([c6ead5b](https://github.com/Kuingsmile/PicList/commit/c6ead5b))
* server may never start ([73870a5](https://github.com/Kuingsmile/PicList/commit/73870a5))
* settingPage && miniPage style in windows ([3fd9572](https://github.com/Kuingsmile/PicList/commit/3fd9572))
* settings bug ([20d3cf9](https://github.com/Kuingsmile/PicList/commit/20d3cf9)), closes [#710](https://github.com/Kuingsmile/PicList/issues/710)
* shift key function in gallery page ([5895889](https://github.com/Kuingsmile/PicList/commit/5895889))
* shortkey disabled failure ([4f0809e](https://github.com/Kuingsmile/PicList/commit/4f0809e)), closes [#534](https://github.com/Kuingsmile/PicList/issues/534)
* shortKeyConfig maybe undefined ([7b5e5ef](https://github.com/Kuingsmile/PicList/commit/7b5e5ef)), closes [#557](https://github.com/Kuingsmile/PicList/issues/557)
* showFileExplorer result bug ([b6b2eea](https://github.com/Kuingsmile/PicList/commit/b6b2eea))
* some bugs ([a676c08](https://github.com/Kuingsmile/PicList/commit/a676c08)), closes [#722](https://github.com/Kuingsmile/PicList/issues/722)
* some bugs will case picgo-gui-local.log too large ([012a01d](https://github.com/Kuingsmile/PicList/commit/012a01d)), closes [#995](https://github.com/Kuingsmile/PicList/issues/995)
* some case will cause picgo-gui-local.log too large ([3c01861](https://github.com/Kuingsmile/PicList/commit/3c01861))
* some texts in zh-TW ([#978](https://github.com/Kuingsmile/PicList/issues/978)) ([531bc13](https://github.com/Kuingsmile/PicList/commit/531bc13))
* some win10 upload clipboard image crash ([cc182b0](https://github.com/Kuingsmile/PicList/commit/cc182b0))
* travis-ci bug ([b357dfb](https://github.com/Kuingsmile/PicList/commit/b357dfb))
* upload clipboard images via http should return list ([ae69263](https://github.com/Kuingsmile/PicList/commit/ae69263)), closes [#721](https://github.com/Kuingsmile/PicList/issues/721)
* upload-area can't upload images ([4000cea](https://github.com/Kuingsmile/PicList/commit/4000cea))
* uploader error in linux ([ab762ef](https://github.com/Kuingsmile/PicList/commit/ab762ef)), closes [#627](https://github.com/Kuingsmile/PicList/issues/627)
* upyun options is not required ([167e424](https://github.com/Kuingsmile/PicList/commit/167e424)), closes [#1002](https://github.com/Kuingsmile/PicList/issues/1002)
* url encode before uploading by url ([ce2b5cd](https://github.com/Kuingsmile/PicList/commit/ce2b5cd)), closes [#581](https://github.com/Kuingsmile/PicList/issues/581)
* url encode bug && copy-paste url encode bug ([4de7a1d](https://github.com/Kuingsmile/PicList/commit/4de7a1d)), closes [#996](https://github.com/Kuingsmile/PicList/issues/996)
* url uploader bug ([96544f5](https://github.com/Kuingsmile/PicList/commit/96544f5))
* urlEncode bug when copy ([6c6f847](https://github.com/Kuingsmile/PicList/commit/6c6f847)), closes [#731](https://github.com/Kuingsmile/PicList/issues/731)
* use uploader first ([92022a6](https://github.com/Kuingsmile/PicList/commit/92022a6))
* **website:** website pictures error ([a5b6526](https://github.com/Kuingsmile/PicList/commit/a5b6526))
* windows cli uploading bug ([321e339](https://github.com/Kuingsmile/PicList/commit/321e339)), closes [#657](https://github.com/Kuingsmile/PicList/issues/657)
* windows ia32 && x64 build options ([bdf523a](https://github.com/Kuingsmile/PicList/commit/bdf523a))
* windows upload clipboard file with builtin-clipboard not work ([7b50ba7](https://github.com/Kuingsmile/PicList/commit/7b50ba7))


### :pencil: Documentation

* add brew cask source ([6122e17](https://github.com/Kuingsmile/PicList/commit/6122e17))
* add flutter-picgo ([92ff282](https://github.com/Kuingsmile/PicList/commit/92ff282))
* add gitads ([2d42381](https://github.com/Kuingsmile/PicList/commit/2d42381))
* add note for windows electron mirror ([46a49ed](https://github.com/Kuingsmile/PicList/commit/46a49ed))
* add PicHoro ([a355bc0](https://github.com/Kuingsmile/PicList/commit/a355bc0))
* fix electron_mirror link error ([5d06469](https://github.com/Kuingsmile/PicList/commit/5d06469)), closes [#849](https://github.com/Kuingsmile/PicList/issues/849)
* remove weibo picbed ([e81b8f4](https://github.com/Kuingsmile/PicList/commit/e81b8f4))
* rm gitads ([bb90e17](https://github.com/Kuingsmile/PicList/commit/bb90e17))
* update choco install picgo ([f357557](https://github.com/Kuingsmile/PicList/commit/f357557))
* update cos links ([3102d7b](https://github.com/Kuingsmile/PicList/commit/3102d7b))
* update discussions in doc ([e793599](https://github.com/Kuingsmile/PicList/commit/e793599))
* update docs ([fd7673e](https://github.com/Kuingsmile/PicList/commit/fd7673e))
* update FAQ ([a79efbf](https://github.com/Kuingsmile/PicList/commit/a79efbf))
* update FAQ ([58420c8](https://github.com/Kuingsmile/PicList/commit/58420c8))
* update FAQ && ISSUE_TEMPLATE ([2c57a27](https://github.com/Kuingsmile/PicList/commit/2c57a27))
* update FAQ.md ([#1011](https://github.com/Kuingsmile/PicList/issues/1011)) ([05998bb](https://github.com/Kuingsmile/PicList/commit/05998bb))
* update install command by Homebrew ([#599](https://github.com/Kuingsmile/PicList/issues/599)) ([bd2311b](https://github.com/Kuingsmile/PicList/commit/bd2311b))
* update installation by scoop ([91b397d](https://github.com/Kuingsmile/PicList/commit/91b397d)), closes [#295](https://github.com/Kuingsmile/PicList/issues/295)
* update readme ([6bcda9b](https://github.com/Kuingsmile/PicList/commit/6bcda9b)), closes [#849](https://github.com/Kuingsmile/PicList/issues/849) [#850](https://github.com/Kuingsmile/PicList/issues/850)
* update readme ([1c5880a](https://github.com/Kuingsmile/PicList/commit/1c5880a))
* update readme ([2adff1e](https://github.com/Kuingsmile/PicList/commit/2adff1e))
* update readme ([fb014dd](https://github.com/Kuingsmile/PicList/commit/fb014dd))
* update readme ([1b3522e](https://github.com/Kuingsmile/PicList/commit/1b3522e))
* update README ([f491209](https://github.com/Kuingsmile/PicList/commit/f491209))
* update readme & FAQ ([d438f82](https://github.com/Kuingsmile/PicList/commit/d438f82))
* update readme & FAQ ([746635e](https://github.com/Kuingsmile/PicList/commit/746635e))
* update README.md ([f14c584](https://github.com/Kuingsmile/PicList/commit/f14c584))
* update README.md ([#555](https://github.com/Kuingsmile/PicList/issues/555)) ([2151857](https://github.com/Kuingsmile/PicList/commit/2151857))
* update site ([fe9e19a](https://github.com/Kuingsmile/PicList/commit/fe9e19a))


### :package: Chore

* add issue template ([db6c5b8](https://github.com/Kuingsmile/PicList/commit/db6c5b8))
* add mac-arm64 build support ([f2a4197](https://github.com/Kuingsmile/PicList/commit/f2a4197))
* add main process hot reload ([3fd6e4e](https://github.com/Kuingsmile/PicList/commit/3fd6e4e))
* add picgo bump-version ([37f1d34](https://github.com/Kuingsmile/PicList/commit/37f1d34))
* change travis-ci -> GitHub Actions ([064f37d](https://github.com/Kuingsmile/PicList/commit/064f37d))
* fix eslint error notice in indent ([69e1dc8](https://github.com/Kuingsmile/PicList/commit/69e1dc8))
* fix github action build scripts ([e6b9d88](https://github.com/Kuingsmile/PicList/commit/e6b9d88))
* fix version error ([0a9e169](https://github.com/Kuingsmile/PicList/commit/0a9e169))
* types change ([43d2a8e](https://github.com/Kuingsmile/PicList/commit/43d2a8e))
* up issue template ([5f1fb08](https://github.com/Kuingsmile/PicList/commit/5f1fb08))
* update ci build scripts ([56e814a](https://github.com/Kuingsmile/PicList/commit/56e814a))
* update cos upload url ([86012c0](https://github.com/Kuingsmile/PicList/commit/86012c0))
* update electron from v6 -> v16 ([ea20d3b](https://github.com/Kuingsmile/PicList/commit/ea20d3b))
* update fix-path ([bcaf255](https://github.com/Kuingsmile/PicList/commit/bcaf255)), closes [#774](https://github.com/Kuingsmile/PicList/issues/774)
* update funding url ([024d9cf](https://github.com/Kuingsmile/PicList/commit/024d9cf))
* update macOS tray icon ([87161b3](https://github.com/Kuingsmile/PicList/commit/87161b3))
* update manually action ([351fbda](https://github.com/Kuingsmile/PicList/commit/351fbda))



# :tada: 2.4.0-beta.0 (2023-01-05)


### :sparkles: Features

* add file-name in gallery & add unknown-file-type placholder image ([f0787d3](https://github.com/Molunerfinn/PicGo/commit/f0787d3)), closes [#1050](https://github.com/Molunerfinn/PicGo/issues/1050)
* add file-name in tray-page ([c011654](https://github.com/Molunerfinn/PicGo/commit/c011654)), closes [#1054](https://github.com/Molunerfinn/PicGo/issues/1054)
* support multiple config ([#1016](https://github.com/Molunerfinn/PicGo/issues/1016)) ([9555649](https://github.com/Molunerfinn/PicGo/commit/9555649))


### :bug: Bug Fixes

* handleUploaderConfig should be placed in main/utils ([fc897ce](https://github.com/Molunerfinn/PicGo/commit/fc897ce))
* nsis script ([44f5fbb](https://github.com/Molunerfinn/PicGo/commit/44f5fbb)), closes [#1019](https://github.com/Molunerfinn/PicGo/issues/1019)


### :pencil: Documentation

* update FAQ.md ([#1011](https://github.com/Molunerfinn/PicGo/issues/1011)) ([05998bb](https://github.com/Molunerfinn/PicGo/commit/05998bb))



## :tada: 2.3.1 (2022-11-13)


### :sparkles: Features

* add $extName for paste template ([64e54d0](https://github.com/Molunerfinn/PicGo/commit/64e54d0)), closes [#1000](https://github.com/Molunerfinn/PicGo/issues/1000)


### :bug: Bug Fixes

* upyun options is not required ([167e424](https://github.com/Molunerfinn/PicGo/commit/167e424)), closes [#1002](https://github.com/Molunerfinn/PicGo/issues/1002)



## :tada: 2.3.1-beta.8 (2022-10-30)


### :sparkles: Features

* add remoteNotice ([9317871](https://github.com/Molunerfinn/PicGo/commit/9317871))
* macOS tray icon more clearer ([ecd462f](https://github.com/Molunerfinn/PicGo/commit/ecd462f))


### :bug: Bug Fixes

* url encode bug && copy-paste url encode bug ([4de7a1d](https://github.com/Molunerfinn/PicGo/commit/4de7a1d)), closes [#996](https://github.com/Molunerfinn/PicGo/issues/996)


### :pencil: Documentation

* add PicHoro ([a355bc0](https://github.com/Molunerfinn/PicGo/commit/a355bc0))



## :tada: 2.3.1-beta.7 (2022-10-23)


### :sparkles: Features

* add zh-TW.yml ([#976](https://github.com/Molunerfinn/PicGo/issues/976)) ([72371de](https://github.com/Molunerfinn/PicGo/commit/72371de))


### :bug: Bug Fixes

* change decodeURI -> decodeURIComponent & encode also ([7677f1e](https://github.com/Molunerfinn/PicGo/commit/7677f1e))
* macOS tray icon background color bug ([9791ff2](https://github.com/Molunerfinn/PicGo/commit/9791ff2)), closes [#970](https://github.com/Molunerfinn/PicGo/issues/970)
* some bugs will case picgo-gui-local.log too large ([012a01d](https://github.com/Molunerfinn/PicGo/commit/012a01d)), closes [#995](https://github.com/Molunerfinn/PicGo/issues/995)
* some case will cause picgo-gui-local.log too large ([3c01861](https://github.com/Molunerfinn/PicGo/commit/3c01861))
* some texts in zh-TW ([#978](https://github.com/Molunerfinn/PicGo/issues/978)) ([531bc13](https://github.com/Molunerfinn/PicGo/commit/531bc13))


### :pencil: Documentation

* update readme & FAQ ([d438f82](https://github.com/Molunerfinn/PicGo/commit/d438f82))



## :tada: 2.3.1-beta.6 (2022-09-04)


### :sparkles: Features

* cli support uploading image with url ([e848918](https://github.com/Molunerfinn/PicGo/commit/e848918))
* finish i18n system ([428ffc7](https://github.com/Molunerfinn/PicGo/commit/428ffc7))


### :bug: Bug Fixes

* macos clipboard image can't show on tray page ([20e38f4](https://github.com/Molunerfinn/PicGo/commit/20e38f4)), closes [#961](https://github.com/Molunerfinn/PicGo/issues/961)
* showFileExplorer result bug ([b6b2eea](https://github.com/Molunerfinn/PicGo/commit/b6b2eea))
* windows upload clipboard file with builtin-clipboard not work ([7b50ba7](https://github.com/Molunerfinn/PicGo/commit/7b50ba7))


### :package: Chore

* up issue template ([5f1fb08](https://github.com/Molunerfinn/PicGo/commit/5f1fb08))
* update cos upload url ([86012c0](https://github.com/Molunerfinn/PicGo/commit/86012c0))



## :tada: 2.3.1-beta.5 (2022-08-14)


### :sparkles: Features

* add dist upload to cos & update checkupdate logic ([c926414](https://github.com/Molunerfinn/PicGo/commit/c926414))
* add logFileSizeLimit for log file ([219b367](https://github.com/Molunerfinn/PicGo/commit/219b367)), closes [#935](https://github.com/Molunerfinn/PicGo/issues/935) [#945](https://github.com/Molunerfinn/PicGo/issues/945)
* add server response headers for CORS ([#939](https://github.com/Molunerfinn/PicGo/issues/939)) ([fb69bad](https://github.com/Molunerfinn/PicGo/commit/fb69bad))
* tray-window add open-setting-window button ([83ab3c6](https://github.com/Molunerfinn/PicGo/commit/83ab3c6))
* update tray icon in macOS 11 or 12 ([4ebdc72](https://github.com/Molunerfinn/PicGo/commit/4ebdc72)), closes [#776](https://github.com/Molunerfinn/PicGo/issues/776)


### :bug: Bug Fixes

* build error ([1db84a2](https://github.com/Molunerfinn/PicGo/commit/1db84a2))
* plugin config can't save ([09e4e82](https://github.com/Molunerfinn/PicGo/commit/09e4e82)), closes [#943](https://github.com/Molunerfinn/PicGo/issues/943)


### :package: Chore

* fix github action build scripts ([e6b9d88](https://github.com/Molunerfinn/PicGo/commit/e6b9d88))
* fix version error ([0a9e169](https://github.com/Molunerfinn/PicGo/commit/0a9e169))
* update macOS tray icon ([87161b3](https://github.com/Molunerfinn/PicGo/commit/87161b3))
* update manually action ([351fbda](https://github.com/Molunerfinn/PicGo/commit/351fbda))


### :pencil: Documentation

* update cos links ([3102d7b](https://github.com/Molunerfinn/PicGo/commit/3102d7b))



## :tada: 2.3.1-beta.4 (2022-06-12)


### :bug: Bug Fixes

* **db:** fix some db bugs ([d3bb5ca](https://github.com/Molunerfinn/PicGo/commit/d3bb5ca)), closes [#873](https://github.com/Molunerfinn/PicGo/issues/873) [#806](https://github.com/Molunerfinn/PicGo/issues/806)
* **gallery:** can't copy gallery pics link ([8d861be](https://github.com/Molunerfinn/PicGo/commit/8d861be)), closes [#901](https://github.com/Molunerfinn/PicGo/issues/901)


### :pencil: Documentation

* fix electron_mirror link error ([5d06469](https://github.com/Molunerfinn/PicGo/commit/5d06469)), closes [#849](https://github.com/Molunerfinn/PicGo/issues/849)
* update FAQ ([a79efbf](https://github.com/Molunerfinn/PicGo/commit/a79efbf))
* update readme & FAQ ([746635e](https://github.com/Molunerfinn/PicGo/commit/746635e))


### :package: Chore

* add issue template ([db6c5b8](https://github.com/Molunerfinn/PicGo/commit/db6c5b8))



## :tada: 2.3.1-beta.3 (2022-04-04)


### :sparkles: Features

* add i18n for en ([1936ccf](https://github.com/Molunerfinn/PicGo/commit/1936ccf))
* add tencent-cos options for url ([af291e4](https://github.com/Molunerfinn/PicGo/commit/af291e4)), closes [#862](https://github.com/Molunerfinn/PicGo/issues/862) [#863](https://github.com/Molunerfinn/PicGo/issues/863) [#865](https://github.com/Molunerfinn/PicGo/issues/865) [#524](https://github.com/Molunerfinn/PicGo/issues/524) [#845](https://github.com/Molunerfinn/PicGo/issues/845) [#732](https://github.com/Molunerfinn/PicGo/issues/732)
* add upload-clipboard-image from electron' clipboard ([27628da](https://github.com/Molunerfinn/PicGo/commit/27628da)), closes [#822](https://github.com/Molunerfinn/PicGo/issues/822)
* add wayland support for linux ([f1c8507](https://github.com/Molunerfinn/PicGo/commit/f1c8507))
* click cancel in rename-window will use origin filename now ([04701d4](https://github.com/Molunerfinn/PicGo/commit/04701d4)), closes [#791](https://github.com/Molunerfinn/PicGo/issues/791)


### :bug: Bug Fixes

* fix mini-page can't upload image from dragging browser image ([6bcd019](https://github.com/Molunerfinn/PicGo/commit/6bcd019)), closes [#822](https://github.com/Molunerfinn/PicGo/issues/822)
* mini window not always on top after reopen ([c79a286](https://github.com/Molunerfinn/PicGo/commit/c79a286))
* notification freeze the main-process after uploading with clipboard ([3a50315](https://github.com/Molunerfinn/PicGo/commit/3a50315)), closes [#824](https://github.com/Molunerfinn/PicGo/issues/824)
* picgo.log path error ([6b6ae27](https://github.com/Molunerfinn/PicGo/commit/6b6ae27)), closes [#819](https://github.com/Molunerfinn/PicGo/issues/819)


### :pencil: Documentation

* update readme ([6bcda9b](https://github.com/Molunerfinn/PicGo/commit/6bcda9b)), closes [#849](https://github.com/Molunerfinn/PicGo/issues/849) [#850](https://github.com/Molunerfinn/PicGo/issues/850)


### :package: Chore

* types change ([43d2a8e](https://github.com/Molunerfinn/PicGo/commit/43d2a8e))
* update fix-path ([bcaf255](https://github.com/Molunerfinn/PicGo/commit/bcaf255)), closes [#774](https://github.com/Molunerfinn/PicGo/issues/774)



## :tada: 2.3.1-beta.2 (2022-01-06)


### :bug: Bug Fixes

* electron builder actions bug ([5dd6e72](https://github.com/Molunerfinn/PicGo/commit/5dd6e72))
* linux github actions workflow bug ([5cb8151](https://github.com/Molunerfinn/PicGo/commit/5cb8151))



## :tada: 2.3.1-beta.1 (2022-01-05)


### :package: Chore

* update ci build scripts ([56e814a](https://github.com/Molunerfinn/PicGo/commit/56e814a))



## :tada: 2.3.1-beta.0 (2022-01-05)


### :bug: Bug Fixes

* mini window drag bug ([34b3656](https://github.com/Molunerfinn/PicGo/commit/34b3656))


### :package: Chore

* add mac-arm64 build support ([f2a4197](https://github.com/Molunerfinn/PicGo/commit/f2a4197))
* update electron from v6 -> v16 ([ea20d3b](https://github.com/Molunerfinn/PicGo/commit/ea20d3b))



# :tada: 2.3.0 (2021-09-11)


### :sparkles: Features

* add open devtool option ([75e3edc](https://github.com/Molunerfinn/PicGo/commit/75e3edc))


### :bug: Bug Fixes

* shift key function in gallery page ([5895889](https://github.com/Molunerfinn/PicGo/commit/5895889))
* some bugs ([a676c08](https://github.com/Molunerfinn/PicGo/commit/a676c08)), closes [#722](https://github.com/Molunerfinn/PicGo/issues/722)
* urlEncode bug when copy ([6c6f847](https://github.com/Molunerfinn/PicGo/commit/6c6f847)), closes [#731](https://github.com/Molunerfinn/PicGo/issues/731)


### :pencil: Documentation

* update FAQ ([58420c8](https://github.com/Molunerfinn/PicGo/commit/58420c8))



# :tada: 2.3.0-beta.8 (2021-08-13)


### :bug: Bug Fixes

* settings bug ([20d3cf9](https://github.com/Molunerfinn/PicGo/commit/20d3cf9)), closes [#710](https://github.com/Molunerfinn/PicGo/issues/710)
* upload clipboard images via http should return list ([ae69263](https://github.com/Molunerfinn/PicGo/commit/ae69263)), closes [#721](https://github.com/Molunerfinn/PicGo/issues/721)



# :tada: 2.3.0-beta.7 (2021-08-01)


### :sparkles: Features

* add gallery db ([6ddd660](https://github.com/Molunerfinn/PicGo/commit/6ddd660))
* add win32 support ([1657542](https://github.com/Molunerfinn/PicGo/commit/1657542)), closes [#632](https://github.com/Molunerfinn/PicGo/issues/632)
* finish custom config path ([7030f7a](https://github.com/Molunerfinn/PicGo/commit/7030f7a)), closes [#255](https://github.com/Molunerfinn/PicGo/issues/255)


### :bug: Bug Fixes

* bug of gallery db for plugin ([96a63ea](https://github.com/Molunerfinn/PicGo/commit/96a63ea))
* enable plugin should reload ([49e5f34](https://github.com/Molunerfinn/PicGo/commit/49e5f34)), closes [#659](https://github.com/Molunerfinn/PicGo/issues/659)
* gallery db bug ([f1eb7f4](https://github.com/Molunerfinn/PicGo/commit/f1eb7f4))
* multiple uploading in the same time will cause output conflict ([06b67e5](https://github.com/Molunerfinn/PicGo/commit/06b67e5)), closes [#666](https://github.com/Molunerfinn/PicGo/issues/666)
* multiple uploading in the same time will cause rename failed ([12cecc2](https://github.com/Molunerfinn/PicGo/commit/12cecc2))
* uploader error in linux ([ab762ef](https://github.com/Molunerfinn/PicGo/commit/ab762ef)), closes [#627](https://github.com/Molunerfinn/PicGo/issues/627)
* use uploader first ([92022a6](https://github.com/Molunerfinn/PicGo/commit/92022a6))
* windows ia32 && x64 build options ([bdf523a](https://github.com/Molunerfinn/PicGo/commit/bdf523a))



# :tada: 2.3.0-beta.6 (2021-04-24)


### :sparkles: Features

* add baidu tongji for analytics ([f536391](https://github.com/Molunerfinn/PicGo/commit/f536391))
* add logs for picgo-server ([2d9e9c0](https://github.com/Molunerfinn/PicGo/commit/2d9e9c0)), closes [#627](https://github.com/Molunerfinn/PicGo/issues/627)
* add privacy policy ([992ff35](https://github.com/Molunerfinn/PicGo/commit/992ff35))


### :bug: Bug Fixes

* add plugin install failed notice ([b05139f](https://github.com/Molunerfinn/PicGo/commit/b05139f))
* default picBed using picBed.uploader instead of picBed.current ([0a986c8](https://github.com/Molunerfinn/PicGo/commit/0a986c8))
* dev error with install vue-devtools ([a657c51](https://github.com/Molunerfinn/PicGo/commit/a657c51)), closes [#653](https://github.com/Molunerfinn/PicGo/issues/653) [#658](https://github.com/Molunerfinn/PicGo/issues/658)
* disable plugin need reload app ([a1b70b4](https://github.com/Molunerfinn/PicGo/commit/a1b70b4))
* fix analytics value ([06d40ef](https://github.com/Molunerfinn/PicGo/commit/06d40ef))
* windows cli uploading bug ([321e339](https://github.com/Molunerfinn/PicGo/commit/321e339)), closes [#657](https://github.com/Molunerfinn/PicGo/issues/657)


### :package: Chore

* add main process hot reload ([3fd6e4e](https://github.com/Molunerfinn/PicGo/commit/3fd6e4e))
* fix eslint error notice in indent ([69e1dc8](https://github.com/Molunerfinn/PicGo/commit/69e1dc8))



# :tada: 2.3.0-beta.5 (2021-04-04)


### :sparkles: Features

* add local plugin support && npm registry/proxy support ([f0e1fa1](https://github.com/Molunerfinn/PicGo/commit/f0e1fa1))
* 为Linux系统适配桌面图标栏（Tray） ([#603](https://github.com/Molunerfinn/PicGo/issues/603)) ([0fe3ade](https://github.com/Molunerfinn/PicGo/commit/0fe3ade))


### :bug: Bug Fixes

* default github placeholder ([51d80a6](https://github.com/Molunerfinn/PicGo/commit/51d80a6))


### :package: Chore

* change travis-ci -> GitHub Actions ([064f37d](https://github.com/Molunerfinn/PicGo/commit/064f37d))



# :tada: 2.3.0-beta.4 (2020-12-19)


### :sparkles: Features

* add global value for PicGo get GUI_VERSION & CORE_VERSION ([eab014d](https://github.com/Molunerfinn/PicGo/commit/eab014d))
* **config:** auto configuration backup & fallback to avoid main process crash ([32b8b97](https://github.com/Molunerfinn/PicGo/commit/32b8b97)), closes [#568](https://github.com/Molunerfinn/PicGo/issues/568)


### :bug: Bug Fixes

* disabled plugin won't be shown in plugin page ([33fdb16](https://github.com/Molunerfinn/PicGo/commit/33fdb16))
* shortKeyConfig maybe undefined ([7b5e5ef](https://github.com/Molunerfinn/PicGo/commit/7b5e5ef)), closes [#557](https://github.com/Molunerfinn/PicGo/issues/557)
* url encode before uploading by url ([ce2b5cd](https://github.com/Molunerfinn/PicGo/commit/ce2b5cd)), closes [#581](https://github.com/Molunerfinn/PicGo/issues/581)


### :pencil: Documentation

* add flutter-picgo ([92ff282](https://github.com/Molunerfinn/PicGo/commit/92ff282))
* add gitads ([2d42381](https://github.com/Molunerfinn/PicGo/commit/2d42381))
* rm gitads ([bb90e17](https://github.com/Molunerfinn/PicGo/commit/bb90e17))
* update discussions in doc ([e793599](https://github.com/Molunerfinn/PicGo/commit/e793599))
* update install command by Homebrew ([#599](https://github.com/Molunerfinn/PicGo/issues/599)) ([bd2311b](https://github.com/Molunerfinn/PicGo/commit/bd2311b))
* update README.md ([#555](https://github.com/Molunerfinn/PicGo/issues/555)) ([2151857](https://github.com/Molunerfinn/PicGo/commit/2151857))



# :tada: 2.3.0-beta.3 (2020-07-12)


### :bug: Bug Fixes

* choose default picBed failure ([21d3942](https://github.com/Molunerfinn/PicGo/commit/21d3942)), closes [#537](https://github.com/Molunerfinn/PicGo/issues/537)
* shortkey disabled failure ([4f0809e](https://github.com/Molunerfinn/PicGo/commit/4f0809e)), closes [#534](https://github.com/Molunerfinn/PicGo/issues/534)



# :tada: 2.3.0-beta.2 (2020-07-12)


### :sparkles: Features

* add qrcode for picbeds' config ([7fabc47](https://github.com/Molunerfinn/PicGo/commit/7fabc47))


### :bug: Bug Fixes

* encoding the result of picgo-server ([db71139](https://github.com/Molunerfinn/PicGo/commit/db71139))
* initialize db bugs ([5f87018](https://github.com/Molunerfinn/PicGo/commit/5f87018))


### :pencil: Documentation

* update readme ([1c5880a](https://github.com/Molunerfinn/PicGo/commit/1c5880a))



# :tada: 2.3.0-beta.1 (2020-06-28)


### :bug: Bug Fixes

* auto-copy option && copy style ([b6e3adb](https://github.com/Molunerfinn/PicGo/commit/b6e3adb))
* beta version update bug ([18ad542](https://github.com/Molunerfinn/PicGo/commit/18ad542))
* paste url encoding bug ([59d3eba](https://github.com/Molunerfinn/PicGo/commit/59d3eba)), closes [#454](https://github.com/Molunerfinn/PicGo/issues/454)


### :pencil: Documentation

* update FAQ && ISSUE_TEMPLATE ([2c57a27](https://github.com/Molunerfinn/PicGo/commit/2c57a27))
* update readme ([2adff1e](https://github.com/Molunerfinn/PicGo/commit/2adff1e))



# :tada: 2.3.0-beta.0 (2020-04-30)


### :sparkles: Features

* add autoCopy option for users to use or not ([67e526f](https://github.com/Molunerfinn/PicGo/commit/67e526f))
* add beta-version update support ([ad6acd8](https://github.com/Molunerfinn/PicGo/commit/ad6acd8))
* add smms-v2 support ([3f3ea69](https://github.com/Molunerfinn/PicGo/commit/3f3ea69))
* add uploading image from URL support ([a28c678](https://github.com/Molunerfinn/PicGo/commit/a28c678))
* finish all-select && shift multi-select ([2aeca50](https://github.com/Molunerfinn/PicGo/commit/2aeca50)), closes [#342](https://github.com/Molunerfinn/PicGo/issues/342)


### :bug: Bug Fixes

* confused port number auto increasing when opening a new PicGo app ([cd70a1a](https://github.com/Molunerfinn/PicGo/commit/cd70a1a))
* correct inputbox value && remove listener ([32334e9](https://github.com/Molunerfinn/PicGo/commit/32334e9))
* give a hint when node.js is not installed ([7e86618](https://github.com/Molunerfinn/PicGo/commit/7e86618))
* right-click menu upload fails with PicGo open ([96cdfea](https://github.com/Molunerfinn/PicGo/commit/96cdfea)), closes [#415](https://github.com/Molunerfinn/PicGo/issues/415)
* some win10 upload clipboard image crash ([cc182b0](https://github.com/Molunerfinn/PicGo/commit/cc182b0))
* travis-ci bug ([b357dfb](https://github.com/Molunerfinn/PicGo/commit/b357dfb))
* url uploader bug ([96544f5](https://github.com/Molunerfinn/PicGo/commit/96544f5))


### :pencil: Documentation

* update choco install picgo ([f357557](https://github.com/Molunerfinn/PicGo/commit/f357557))
* update docs ([fd7673e](https://github.com/Molunerfinn/PicGo/commit/fd7673e))
* update readme ([fb014dd](https://github.com/Molunerfinn/PicGo/commit/fb014dd))


### :package: Chore

* update funding url ([024d9cf](https://github.com/Molunerfinn/PicGo/commit/024d9cf))



## :tada: 2.2.2 (2020-01-20)


### :bug: Bug Fixes

* picgo-server upload clipboard file's result bug ([4ebd76f](https://github.com/Molunerfinn/PicGo/commit/4ebd76f))
* releaseUrl may can't get latest version ([ee46ab1](https://github.com/Molunerfinn/PicGo/commit/ee46ab1))



## :tada: 2.2.1 (2020-01-09)


### :sparkles: Features

* add alias for plugin config name ([5a06483](https://github.com/Molunerfinn/PicGo/commit/5a06483))
* add aliyun oss options ([a33f1ad](https://github.com/Molunerfinn/PicGo/commit/a33f1ad)), closes [#347](https://github.com/Molunerfinn/PicGo/issues/347)
* **server:** add http server for uploading images by a http request ([c56d4ef](https://github.com/Molunerfinn/PicGo/commit/c56d4ef))
* add server config settings ([6b57cf7](https://github.com/Molunerfinn/PicGo/commit/6b57cf7))
* only shows visible pic-beds ([9d4d605](https://github.com/Molunerfinn/PicGo/commit/9d4d605)), closes [#310](https://github.com/Molunerfinn/PicGo/issues/310)


### :bug: Bug Fixes

* decrease title-bar z-index when config-form dialog shows ([f2750e1](https://github.com/Molunerfinn/PicGo/commit/f2750e1))
* **website:** website pictures error ([a5b6526](https://github.com/Molunerfinn/PicGo/commit/a5b6526))
* add new tray icon for macOS dark-mode ([c5adf3b](https://github.com/Molunerfinn/PicGo/commit/c5adf3b)), closes [#267](https://github.com/Molunerfinn/PicGo/issues/267)
* beforeOpen handler in windows ([cd30a6c](https://github.com/Molunerfinn/PicGo/commit/cd30a6c))
* busApi event register first && emit later ([e1a0cbb](https://github.com/Molunerfinn/PicGo/commit/e1a0cbb))
* enum type error ([4e3fa28](https://github.com/Molunerfinn/PicGo/commit/4e3fa28))
* handle empty request-body ([81e6acb](https://github.com/Molunerfinn/PicGo/commit/81e6acb))
* launch error in new structrue ([bc8e641](https://github.com/Molunerfinn/PicGo/commit/bc8e641))
* miniWindow minimize bug ([5f2b7c7](https://github.com/Molunerfinn/PicGo/commit/5f2b7c7))
* plugin config-form && default plugin logo ([514fc40](https://github.com/Molunerfinn/PicGo/commit/514fc40))
* release script ([b4f10c6](https://github.com/Molunerfinn/PicGo/commit/b4f10c6))
* removeById handler error ([c4f0a30](https://github.com/Molunerfinn/PicGo/commit/c4f0a30)), closes [#382](https://github.com/Molunerfinn/PicGo/issues/382)
* rename page not work ([29a55ed](https://github.com/Molunerfinn/PicGo/commit/29a55ed))
* save debug mode && PICGO_ENV into config file ([c6ead5b](https://github.com/Molunerfinn/PicGo/commit/c6ead5b))
* server may never start ([73870a5](https://github.com/Molunerfinn/PicGo/commit/73870a5))
* settingPage && miniPage style in windows ([3fd9572](https://github.com/Molunerfinn/PicGo/commit/3fd9572))


### :pencil: Documentation

* add note for windows electron mirror ([46a49ed](https://github.com/Molunerfinn/PicGo/commit/46a49ed))
* remove weibo picbed ([e81b8f4](https://github.com/Molunerfinn/PicGo/commit/e81b8f4))
* update installation by scoop ([91b397d](https://github.com/Molunerfinn/PicGo/commit/91b397d)), closes [#295](https://github.com/Molunerfinn/PicGo/issues/295)
* update readme ([1b3522e](https://github.com/Molunerfinn/PicGo/commit/1b3522e))
* update README ([f491209](https://github.com/Molunerfinn/PicGo/commit/f491209))
* update site ([fe9e19a](https://github.com/Molunerfinn/PicGo/commit/fe9e19a))



# :tada: 2.2.0 (2020-01-01)


### :sparkles: Features

* add alias for plugin config name ([5a06483](https://github.com/Molunerfinn/PicGo/commit/5a06483))
* add aliyun oss options ([a33f1ad](https://github.com/Molunerfinn/PicGo/commit/a33f1ad)), closes [#347](https://github.com/Molunerfinn/PicGo/issues/347)
* **server:** add http server for uploading images by a http request ([c56d4ef](https://github.com/Molunerfinn/PicGo/commit/c56d4ef))
* add server config settings ([6b57cf7](https://github.com/Molunerfinn/PicGo/commit/6b57cf7))
* only shows visible pic-beds ([9d4d605](https://github.com/Molunerfinn/PicGo/commit/9d4d605)), closes [#310](https://github.com/Molunerfinn/PicGo/issues/310)


### :bug: Bug Fixes

* beforeOpen handler in windows ([cd30a6c](https://github.com/Molunerfinn/PicGo/commit/cd30a6c))
* **website:** website pictures error ([a5b6526](https://github.com/Molunerfinn/PicGo/commit/a5b6526))
* add new tray icon for macOS dark-mode ([c5adf3b](https://github.com/Molunerfinn/PicGo/commit/c5adf3b)), closes [#267](https://github.com/Molunerfinn/PicGo/issues/267)
* busApi event register first && emit later ([e1a0cbb](https://github.com/Molunerfinn/PicGo/commit/e1a0cbb))
* decrease title-bar z-index when config-form dialog shows ([f2750e1](https://github.com/Molunerfinn/PicGo/commit/f2750e1))
* enum type error ([4e3fa28](https://github.com/Molunerfinn/PicGo/commit/4e3fa28))
* handle empty request-body ([81e6acb](https://github.com/Molunerfinn/PicGo/commit/81e6acb))
* launch error in new structrue ([bc8e641](https://github.com/Molunerfinn/PicGo/commit/bc8e641))
* plugin config-form && default plugin logo ([514fc40](https://github.com/Molunerfinn/PicGo/commit/514fc40))
* release script ([b4f10c6](https://github.com/Molunerfinn/PicGo/commit/b4f10c6))
* rename page not work ([29a55ed](https://github.com/Molunerfinn/PicGo/commit/29a55ed))
* save debug mode && PICGO_ENV into config file ([c6ead5b](https://github.com/Molunerfinn/PicGo/commit/c6ead5b))
* settingPage && miniPage style in windows ([3fd9572](https://github.com/Molunerfinn/PicGo/commit/3fd9572))


### :pencil: Documentation

* add note for windows electron mirror ([46a49ed](https://github.com/Molunerfinn/PicGo/commit/46a49ed))
* remove weibo picbed ([e81b8f4](https://github.com/Molunerfinn/PicGo/commit/e81b8f4))
* update installation by scoop ([91b397d](https://github.com/Molunerfinn/PicGo/commit/91b397d)), closes [#295](https://github.com/Molunerfinn/PicGo/issues/295)
* update readme ([1b3522e](https://github.com/Molunerfinn/PicGo/commit/1b3522e))
* update README ([f491209](https://github.com/Molunerfinn/PicGo/commit/f491209))
* update site ([fe9e19a](https://github.com/Molunerfinn/PicGo/commit/fe9e19a))



## :tada: 2.1.2 (2019-04-19)


### :sparkles: Features

* add file-name for customurl ([c59e2bc](https://github.com/Molunerfinn/PicGo/commit/c59e2bc)), closes [#173](https://github.com/Molunerfinn/PicGo/issues/173)


### :bug: Bug Fixes

* log-level filter bug ([4e02244](https://github.com/Molunerfinn/PicGo/commit/4e02244)), closes [#237](https://github.com/Molunerfinn/PicGo/issues/237)
* log-level's reset value from 'all' -> ['all'] ([3c6b329](https://github.com/Molunerfinn/PicGo/commit/3c6b329)), closes [#240](https://github.com/Molunerfinn/PicGo/issues/240) [#237](https://github.com/Molunerfinn/PicGo/issues/237)
* mini window hidden bug in linux ([466dbec](https://github.com/Molunerfinn/PicGo/commit/466dbec)), closes [#239](https://github.com/Molunerfinn/PicGo/issues/239)



## :tada: 2.1.1 (2019-04-16)


### :bug: Bug Fixes

* upload-area can't upload images ([4000cea](https://github.com/Molunerfinn/PicGo/commit/4000cea))



# :tada: 2.1.0 (2019-04-15)


### :sparkles: Features

* add commandline argvs support for picgo app ([6db86ec](https://github.com/Molunerfinn/PicGo/commit/6db86ec))
* add gui-api for remove event ([407b821](https://github.com/Molunerfinn/PicGo/commit/407b821)), closes [#201](https://github.com/Molunerfinn/PicGo/issues/201)
* add windows context menu ([e5fbe75](https://github.com/Molunerfinn/PicGo/commit/e5fbe75))
* add workflow for mac ([7f17697](https://github.com/Molunerfinn/PicGo/commit/7f17697))
* support commandline -> upload images in clipboard ([74c7016](https://github.com/Molunerfinn/PicGo/commit/74c7016))


### :bug: Bug Fixes

* qiniu area option from select group -> input ([c64959a](https://github.com/Molunerfinn/PicGo/commit/c64959a)), closes [#230](https://github.com/Molunerfinn/PicGo/issues/230)


### :pencil: Documentation

* add brew cask source ([6122e17](https://github.com/Molunerfinn/PicGo/commit/6122e17))


### :package: Chore

* add picgo bump-version ([37f1d34](https://github.com/Molunerfinn/PicGo/commit/37f1d34))



