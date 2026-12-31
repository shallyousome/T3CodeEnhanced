# 维护指南

[English](MAINTAINING.md) · **简体中文** · [返回中文首页](README.zh-CN.md)

## 代码结构

| 路径 | 用途 |
| --- | --- |
| `src/` | 分组、项目标记、运行圆环、拼音搜索、语言和样式 |
| `patches/sidebar.patch` | 连接上游侧栏、项目标题、会话标题、会话行及浏览器测试 |
| `upstream.json` | 锁定上游版本、提交以及补丁应用前后的 SHA-256，换行统一为 LF |
| `Temp/` | 下载的上游代码、依赖和本地构建。请在仓库的 `src/` 修改源码 |
| `dist/` | 源码压缩包和校验文件 |

## 本地验证

在仓库根目录执行以下命令。环境版本见[中文首页](README.zh-CN.md)。

```sh
python -B tests/check.py
python scripts/frostline.py prepare
python scripts/frostline.py install
python scripts/frostline.py test --chrome
python scripts/frostline.py build
```

`prepare` 首次运行会获取指定版本的上游源码，校验提交和文件内容，再应用补丁。`install` 会先执行相同的准备步骤，然后安装依赖。已有 Chrome 可直接使用 `--chrome`，省略该选项时需提前安装与上游工具链匹配的 Playwright Chromium。

验证时检查拖拽分组、重启后保留分组、首字母搜索、清空搜索、选中会话的运行圆环以及恢复官方前端。重新构建前，先让桌面端切回官方前端，再将旧构建移到其他目录留作回退。

## 更新截图

`python scripts/frostline.py demo --chrome` 会在隔离浏览器中使用示例数据刷新英文截图。中文截图使用简体中文语言包和虚构项目，分别保存为 `screenshots/sidebar.zh-CN.png` 和 `screenshots/group.zh-CN.png`。确认侧栏和弹窗语言与文档一致，检查截图边缘、悬浮提示和文件元数据。

## 适配新版本

1. 查看目标版本的许可、品牌政策和自定义前端说明。保留现有补丁及可用构建，另建干净的上游工作目录。
2. 在目标版本中运行 `git apply --check` 检查补丁。手动解决五个侧栏文件的冲突，保持后端不变。
3. 在复制增强模块前，用 `git diff --binary -- apps/web/src/components` 生成集成差异。核对文件清单，同时更新 `upstream.json` 的版本、提交和文件指纹。校验失败时先排查差异。
4. 核对 Node、pnpm、语言接口、图标、浏览器配置和自定义前端加载方式。完成回归测试并记录实际验证的版本。

## 源码打包

```sh
python -B scripts/source_zip.py
```

该命令按固定清单离线生成 ZIP 和 SHA-256 校验文件，无需 Node，也不会自动上传。解压后在包内重新运行 `python -B tests/check.py`。

发布前检查暂存区、四张截图及压缩包。排除真实项目和对话、桌面配置、本机路径、浏览器存储、凭证、日志、Git 历史和编译产物。保留许可文件、来源说明和非官方声明。详见[许可与归属声明](NOTICE.zh-CN.md)。
