# Frostline Sidebar — Custom project groups for T3 Code

**English** · [简体中文](README.zh-CN.md)

Frostline Sidebar is an **unofficial custom frontend for T3 Code desktop v0.1.17**. Organize projects into collapsible groups, drag them into order and find Chinese project or thread titles by pinyin initials. Keep your existing T3 Code conversations, model picker and agent connections.

This project is independent of T3 Tools, Inc. It is not maintained or endorsed by them.

[Feature comparison](#feature-comparison) · [Quick start](#quick-start) · [Enable and restore](#enable-and-restore) · [FAQ](#faq) · [Maintenance](MAINTAINING.md)

<p>
  <img src="screenshots/sidebar.png" width="240" alt="T3 Code sidebar with pinned threads, grouped projects and a running thread">
  <img src="screenshots/group.png" width="340" align="top" alt="New group dialog with a group name and 24 icon choices">
</p>

## Feature comparison

| Task | T3 Code desktop v0.1.17 | With Frostline Sidebar |
| --- | --- | --- |
| Organize projects | Project folders list their threads | Add a level above projects, such as Development, Everyday or Paused. Collapse a group to hide low-priority projects. |
| Reorder projects | Manual project ordering | Drag a project onto a group header to move it, or onto another project to insert it just above that project. |
| Search conversations | Text search across threads | Also match Chinese project and thread titles by initials. Type `xh` to find 星河旅行. Clear the query to restore the groups. |
| Track running threads | Dashed working icon | A rotating ring stays visible when the running thread is selected. In a collapsed single-thread project, look beside the project name. |
| Continue a conversation | Native chat, model selection and agent execution | Same T3 Code backend and conversation history. No migration required. |

The [integration patch](patches/sidebar.patch) targets five sidebar and test files in the [pinned upstream version](upstream.json). Only the frontend changes.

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

The install command clones the tagged source under **Temp/v0.1.17/upstream**, verifies the revision, applies the patch and installs filtered dependencies with a frozen lockfile. The build prints the path to **Temp/v0.1.17/frontend**. The script refuses to overwrite an existing build.

## Enable and restore

Review the code before trusting a custom frontend. It runs with desktop permissions, including access to conversations and connected environments. Save drafts before switching.

1. Check **About** for the exact desktop version.
2. Open **View → Use Custom Frontend…** (press Alt to reveal the menu on Windows or Linux).
3. Choose the built folder containing index.html. Select **Trust and Use** only after review.
4. To revert, use **View → Restore Bundled Frontend**. If the desktop previously used another custom build, select that original folder instead.

The build does not change desktop settings or activate the frontend. See upstream’s [desktop instructions](https://github.com/pingdotgg/t3code/blob/v0.1.17/docs/user/custom-frontends.md).

## FAQ

### Is Frostline Sidebar a T3 Code plugin or a theme?

It is a source patch for the desktop custom frontend feature. It changes how the sidebar groups and searches projects as well as how it looks. Build it locally, then select `Temp/v0.1.17/frontend` in T3 Code. The source checkout cannot be loaded directly.

### How do I hide inactive projects without closing their threads?

Drag the projects to **Paused** and collapse the group. Expand it to resume a conversation. Group names only organize the sidebar. Moving a project does not pause a running agent, mark a task complete or move files.

### How do I create or delete a project group?

Right-click the space below the project list or a group header and select **New group**. Enter a name and optionally choose one of 24 icons. The default is a folder. Right-click a group header to delete it. Its projects move to **Ungrouped**, which disappears when empty.

### Why does pinyin search miss some names?

The [initials matcher](src/initials.ts) uses the browser’s default pinyin ordering for each character. It cannot infer every pronunciation from context. If initials miss a name, search with the original Chinese characters.

### Where are groups saved? Do they sync across devices?

Group names, project identifiers, ordering and expanded state stay in local frontend storage under the `frostline:` prefix. Identifiers may include project paths. Clearing app storage can remove preferences. Frostline adds no sync service, account or analytics.

### Can I upgrade T3 Code?

Only v0.1.17 has been verified. Restore the bundled frontend before upgrading and keep the previous build. See [Maintenance](MAINTAINING.md) for porting instructions.

## Distribution

[MIT](LICENSE). Based on the [v0.1.17 source](https://github.com/pingdotgg/t3code/tree/v0.1.17). This is a source-only distribution. Locally built files can include upstream branding and third-party assets. Do not redistribute that folder as a release of this project. See [NOTICE.md](NOTICE.md).
