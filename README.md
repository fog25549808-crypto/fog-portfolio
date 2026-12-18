# FOG / 唐伟个人作品集

唐伟，计算机科学与技术专业。这是我的第一个网站，也是《开发工具与工程实践》课程作品。

当前定稿采用红底印刷海报式首页，包含网点肖像、逆时针自转、鼠标与触屏粒子交互、作品弹窗、游戏厅及两版早期网页展示。无需 npm build，解压后可直接本地运行。

## 启动方式

解压网站源码 ZIP，双击根目录 `index.html`。必须保留整个目录，不能仅复制 HTML。

若已安装 Python，也可在源码目录启动临时本地预览：

```bash
python -m http.server 8080 --bind 127.0.0.1
```

然后打开 `http://127.0.0.1:8080/`，结束时在终端按 Ctrl+C。

以上是本地预览。2026年12月18日已完成真实 Linux / Nginx 首次部署，临时公网地址：<http://8.217.206.70/>。服务器按课程取证临时使用，后续释放后该地址将失效；源码仍可离线运行。

## 技术与主要功能

- HTML、CSS、原生 JavaScript、Canvas / WebGL、原生 dialog。
- 红底、米白网点、金色强调及大字号姓名排版。
- 角色逆时针自动旋转，局部粒子可拨动，提供暂停和重播。
- 关于我仅使用已确认信息；作品包含当前网站、粒子交互和游戏厅集成。
- “设计小插曲”展示轨道初稿、天空实验两版废稿，支持打开离线副本。
- 游戏厅按选择创建 iframe，切换和关闭时移除旧 iframe，同时最多运行一个游戏。
- 游戏厅打开时暂停肖像，关闭后依据进入前的状态恢复；不擅自恢复用户已暂停的画面。
- 所有运行资源本地加载，没有运行时 CDN、远程字体或 npm 依赖。

## 目录结构

```text
.
├── index.html
├── README.md
├── assets/               # 排版、粒子渲染、肖像、纹理及预览图
├── arcade/
│   ├── 2048/
│   ├── packabunchas/
│   ├── black-hole-square/
│   ├── shuttledeck/
│   ├── space-garden/
│   ├── CREDITS.md
│   └── UPSTREAM.json
├── archive/
│   ├── orbit/            # 第一版轨道网页
│   └── skies/            # 第二版天空网页
├── tests/                # 已执行测试记录与截图，不是运行依赖
├── deploy/               # 专用 Nginx 配置与重复发布脚本
├── tools/verify.py       # 无第三方依赖的资源与上游哈希自检
├── 使用说明.md
├── 验收记录.md
└── 文件清单.txt
```

## 游戏与来源

游戏本体不是本人的原创成果，本作品负责集成、外壳设计和交互联动。游戏内部署名、原样 LICENSE、来源清单和逐文件校验保留。

| 游戏 | 来源仓库 | 许可 | 操作 |
| --- | --- | --- | --- |
| 2048 | https://github.com/gabrielecirulli/2048 | MIT | 方向键 / 滑动 |
| PACKABUNCHAS | https://github.com/js13kGames/packabunchas | MIT | 拖拽 / 双点旋转 |
| Black Hole Square | https://github.com/js13kGames/black-hole-square | MIT | 点按 / 滑动 |
| SHUTTLEDECK | https://github.com/js13kGames/shuttledeck | MIT | 点按开始 / 使用卡牌 |
| Space Garden | https://github.com/js13kGames/Space-Garden | MIT | WASD / 方向键，建议桌面 |

完整作者、原始仓库及许可证路径见 `arcade/CREDITS.md`。人物采用明日香形象及用户提供的多视角素材，不主张该角色形象的原创权利。项目没有为整体源码补写未经权利确认的统一 MIT 授权。

## 测试与限制

Windows Chrome 中完成 1440×900 桌面、390×844 手机触屏模拟；直接 `file://` 离线打开和本地 HTTP 四组测试通过。检查了首页初始化、弹窗、粒子与暂停、游戏加载切换、焦点返回、旧 iframe 移除、两版废稿与预览图，以及零外部运行请求。

实际输入测试覆盖 2048 方向键/滑动、PACKABUNCHAS 模式选择和拖拽/旋转、Black Hole Square 解谜点按、SHUTTLEDECK 卡牌和 Space Garden 键盘飞行。详细记录见 `验收记录.md` 与 `tests/`。

未测试实体手机、Safari 和 Firefox，未完整通关。Space Garden 需要键盘；手机竖屏下部分游戏文字较小。其他浏览器可能限制 file:// localStorage，遇到存档或加载问题建议使用本地 HTTP。游戏 iframe 获焦时不承诺 Escape 可用，始终可用游戏厅的返回按钮。

## 仓库与部署状态

个人主页：https://github.com/fog25549808-crypto

项目公开仓库：<https://github.com/fog25549808-crypto/fog-portfolio>。

2026年12月18日已通过命令行 SSH 登录阿里云香港 Ubuntu 22.04.5 LTS，使用 apt 安装 Nginx 1.18.0、Git 与 rsync；通过 SCP 上传完整运行目录，使用独立站点配置发布至 `/var/www/fog-portfolio`，`nginx -t` 通过且服务为 active。公网首页返回 200；71 个运行文件与本地逐字节一致，41 个上游文件哈希核验通过。未使用建站面板或静态托管平台。

源码第一次提交是现有定稿快照，后续提交对应真实的安全规则、部署工具、自检和文档变更；不把它们冒充此前开发过程的完整历史。公开仓库已有至少五次真实提交。更新演示将页脚增加 `· LIVE`，使用本地 commit/push、服务器 pull 和发布脚本更新，不改主视觉。

部署只发布首页、README 及 `assets/`、`arcade/`、`archive/`。`deploy/publish.sh` 不使用 `--delete`，不发布 `.git`、测试、工具或凭据。`python tools/verify.py` 可检查资源和上游文件；加 `--url http://8.217.206.70/` 可核验公网站点文件是否一致。

AI 辅助设计、开发和材料整理；截图与测试记录来自实际本地执行。学校、年级等未经本人确认的信息未填写。

`04-演示视频.mp4` 为网站功能演示录像，包含首页、粒子、作品、废稿、游戏厅、小游戏和手机适配。它不伪造公网地址栏或 SSH 终端画面；若课程严格要求公网地址栏、云控制台或 SSH 终端画面，需另行补录并替换。

查看本作业 Markdown 时，请先解压整个作业包，再打开文件并切换到 Markdown 预览。图片使用同级 `images/` 下的相对路径，不要只从压缩包中单独打开或拷贝某个 Markdown 文件。
