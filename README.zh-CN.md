# Frostline Sidebar

[English](README.md) · **简体中文**

**适用于 T3 Code 桌面版 v0.1.17 的非官方侧栏增强项目。** 本项目独立维护，未获得 T3 Tools, Inc. 的背书，与其没有隶属关系。

[快速开始](#快速开始) · [常见问题](#常见问题) · [维护指南](MAINTAINING.zh-CN.md) · [许可声明](NOTICE.zh-CN.md)

按自己的工作方式整理项目，保留原生会话、模型选择和 Agent 执行流程。此仓库只包含前端增强模块、集成补丁和构建工具。

<p>
  <img src="screenshots/sidebar.zh-CN.png" width="296" alt="项目分组和工作状态">
  <img src="screenshots/group.zh-CN.png" width="376" align="top" alt="新建分组和图标选择">
</p>

## 使用

- 右键列表空白处或分组标题，新建分组。可选 24 个图标，不选时使用文件夹。
- 把项目拖到分组标题即可换组，拖到其他项目上方即可调整顺序。右键删除分组时，项目移入「未分组」。该组为空时自动隐藏。操作不删除文件或会话。
- 点击项目右侧箭头展开会话。只有一个会话时可直接点击项目进入。单会话项目收起时，运行圆环显示在项目名旁。展开后，圆环移到正在运行的会话旁，选中会话时仍然可见。
- 中文标题支持拼音首字母搜索，例如输入 **xh** 可找到「星河旅行」。多音字按默认读音近似匹配。清空搜索后恢复分组视图。
- 增强部分跟随应用语言显示中文或英文，其他语言回退到英文。

分组名、项目标识、排序与折叠状态保存在桌面应用当前设备的本地存储，使用独立的 **frostline:** 前缀。项目标识可能包含目录路径。清除应用数据可能丢失这些设置。本项目不新增后台服务、埋点或跨设备同步。

## 快速开始

准备 Git、Python 3.10 以上版本、Node 和 pnpm。上游指定 Node 26.14.0 和 pnpm 12.26.0。本次在 Windows 使用 Node 24.11.1 与 pnpm 12.26.0 验证。浏览器测试使用已安装的 Chrome。

在可写的短路径下打开终端。如果已下载并解压源码，进入仓库根目录后从第三条命令开始。

```sh
git clone https://github.com/shallyousome/T3CodeEnhanced.git
cd T3CodeEnhanced
python scripts/frostline.py install
python scripts/frostline.py test --chrome
python scripts/frostline.py build
```

首次安装会下载指定版本的上游源码，校验提交和文件指纹，应用补丁并安装前端依赖。构建目录为 **Temp/v0.1.17/frontend**。已有构建不会被覆盖。脚本不会修改桌面配置或自动切换前端。

## 启用与恢复

自定义前端具有桌面应用权限，能够访问对话和已连接的环境。请先审查源码，切换前保存草稿。

1. 在「关于」确认桌面版本与本项目支持的版本一致。
2. 打开 **View → Use Custom Frontend…**。Windows 和 Linux 可按 Alt 显示菜单。
3. 选择包含 index.html 的构建目录。确认信任后点击 **Trust and Use**。
4. 通过 **View → Restore Bundled Frontend** 恢复官方前端。若此前使用其他定制版，重新选择原目录即可。

升级前先保留原构建并检查版本兼容性。参考[上游自定义前端说明](https://github.com/pingdotgg/t3code/blob/v0.1.17/docs/user/custom-frontends.md)。

## 常见问题

### 启用时应该选择哪个目录？

选择构建生成的 `Temp/v0.1.17/frontend`，打开该目录应能直接看到 `index.html`。下载的源码目录不能直接加载。

### 如何显示中文界面？

将 T3 Code 的界面语言切换为简体中文。分组菜单、默认分组和图标名称会跟随应用语言。自己创建的分组保留原名。

### 删除分组后，项目去哪了？

展开「未分组」即可找到。把最后一个项目移入其他分组后，「未分组」会自动隐藏。

### 更新 T3 Code 后还能使用吗？

当前只验证了 v0.1.17。升级前先恢复官方前端，保留原构建目录。适配其他版本请参阅[维护指南](MAINTAINING.zh-CN.md)。

## 许可

本项目按 [MIT](LICENSE) 分发源码，仅提供增强模块和补丁。自行构建的完整前端含有上游品牌素材和第三方资源，不作为本项目发布包。详见[中文许可与归属声明](NOTICE.zh-CN.md)。
