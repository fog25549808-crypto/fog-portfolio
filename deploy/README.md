# Ubuntu / Nginx 发布

2026-12-18 已通过 SSH 在 Ubuntu 22.04.5 LTS 安装 Nginx 1.18.0、
Git 和 rsync，首次通过 SCP 传输并发布到 `/var/www/fog-portfolio`。
公网地址：<http://8.217.206.70/>。这是临时课程实例，不承诺长期在线。

初次安装须先检查 `nginx -T`、目录和配置是否冲突，再安装独立站点配置。
不要覆盖已有站点；仓库应 clone 到 Web 根目录以外。

## 后续更新

在服务器源码检出目录中执行：

```bash
git status --short
git pull --ff-only
python3 tools/verify.py
sudo bash deploy/publish.sh
```

`publish.sh` 只更新首页、README 和三个运行目录，不发布 `.git`、
测试或密钥，不使用 `--delete`。执行前必须已经存在专用站点根目录和 Nginx 配置。

记录实际 commit/push/pull 与浏览器刷新结果后，才能认定更新链完成。
本文件是可复用操作说明，不替代真实执行证据；未执行步骤不可写成成功记录。
