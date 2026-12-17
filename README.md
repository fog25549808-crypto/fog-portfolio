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

以上是本地预览，不等于课程要求的 Linux / Nginx 服务器部署。目前尚未部署，暂无公网地址。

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

项目公开仓库尚未创建并核验，个人主页不是项目仓库。Linux / Nginx 部署与真实远程更新链尚未执行，命令及证据待补，不用 GitHub Pages 等静态托管替代课程要求。

部署时应完整发布首页及 `assets/`、`arcade/`、`archive/`。按实际服务器配置 Nginx root、检查语法、传输文件并验证访问。当前包不包含适用于最终版本的已验证自动部署脚本；不要误用早期网页的部署脚本。

AI 辅助设计、开发和材料整理；截图与测试记录来自实际本地执行。学校、年级等未经本人确认的信息未填写。

作业包已加入 `04-演示视频.mp4`，使用本人提供剪辑的压缩副本，内容不变，约 41 秒、7.1 MB。按完整要求，视频大小上限为 200 MB，当前大小合格，但时长不足课程要求的 3–5 分钟，也不代替完整部署与更新演示。公开仓库及部署证据仍未齐，不能作为全部验收完成的最终提交。

查看本作业 Markdown 时，请先解压整个作业包，再打开文件并切换到 Markdown 预览。图片使用同级 `images/` 下的相对路径，不要只从压缩包中单独打开或拷贝某个 Markdown 文件。
