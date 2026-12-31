# Frostline Sidebar

**English** · [简体中文](README.zh-CN.md)

**Unofficial sidebar customization for T3 Code desktop v0.1.17.** Independent of T3 Tools, Inc. No affiliation, endorsement or maintenance by T3 Tools, Inc.

[Quick start](#quick-start) · [FAQ](#faq) · [Maintenance](MAINTAINING.md) · [Notices](NOTICE.md)

Group projects by how you work, keep pinned conversations close, and find Chinese titles by their pinyin initials. This repository contains the sidebar components and a small set of integration changes. The desktop app provides chat, agent execution and connections.

<p>
  <img src="screenshots/sidebar.png" width="240" alt="Project groups and a running conversation">
  <img src="screenshots/group.png" width="340" align="top" alt="Create a group with an optional icon">
</p>

## Using the sidebar

- Right-click empty space below the list or a group header to create a group. Choose one of 24 icons or leave the default folder.
- Drag a project onto a header to change groups, or onto a project to insert it before that project. Right-click a group header to delete it. Its projects move to **Ungrouped**, which disappears when empty. These actions leave files and conversations intact.
- Use the arrow beside a project to expand its threads. Single-thread projects open directly. Search supports native text matching and approximate pinyin initials, such as **xh** for **星河旅行**. Clear the query to return to the grouped list.
- The extension follows the app language for Chinese and falls back to English. A solid rotating ring indicates work in progress, respecting reduced-motion preferences.

Group names, project identifiers, ordering and expanded state stay in this device’s local frontend storage under the **frostline:** prefix. Identifiers may include project paths. Clearing app storage can remove preferences. No separate server, account, analytics or synchronization service is added.

## Quick start

Use Git, Python 3.10+, Node and pnpm. The pinned upstream declares Node 26.14.0 and pnpm 12.26.0. Local verification used Node 24.11.1 and pnpm 12.26.0 on Windows. The browser test below uses installed Google Chrome.

Use a short, writable path. If you already have the source, open its root directory and skip the first two commands.

```sh
git clone https://github.com/shallyousome/T3CodeEnhanced.git
cd T3CodeEnhanced
python scripts/frostline.py install
python scripts/frostline.py test --chrome
python scripts/frostline.py build
```

The install command clones the tagged source under **Temp/v0.1.17/upstream**, verifies the revision, applies the patch and installs filtered dependencies with a frozen lockfile. The build prints the path to **Temp/v0.1.17/frontend**. The script refuses to overwrite an existing build. Use a short writable checkout path on Windows.

## Enable and restore

Review the code before trusting a custom frontend. It runs with desktop permissions, including access to conversations and connected environments. Save drafts before switching.

1. Check **About** for the exact desktop version.
2. Open **View → Use Custom Frontend…** (press Alt to reveal the menu on Windows or Linux).
3. Choose the built folder containing index.html. Select **Trust and Use** only after review.
4. To revert, use **View → Restore Bundled Frontend**. If the desktop previously used another custom build, select that original folder instead.

The scripts never edit desktop settings, start a server or activate a build. See upstream’s [desktop instructions](https://github.com/pingdotgg/t3code/blob/v0.1.17/docs/user/custom-frontends.md).

## FAQ

**Which folder should I select?** Choose `Temp/v0.1.17/frontend` after building. It contains `index.html` directly.

**Where is the running indicator?** In a collapsed single-thread project, the ring appears beside the project name. Expand the project to see it beside the running thread, even when selected.

**Can I upgrade T3 Code?** Only v0.1.17 has been verified. Restore the bundled frontend before upgrading and keep the previous build. See [Maintenance](MAINTAINING.md) for porting instructions.

## Distribution

[MIT](LICENSE). Based on the [v0.1.17 source](https://github.com/pingdotgg/t3code/tree/v0.1.17). This is a source-only distribution. Locally built files can include upstream branding and third-party assets. Do not redistribute that folder as a release of this project. See [NOTICE.md](NOTICE.md).
