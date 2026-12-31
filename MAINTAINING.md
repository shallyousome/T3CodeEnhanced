# Maintenance

**English** · [简体中文](MAINTAINING.zh-CN.md) · [README](README.md)

## Layout

- **src/** contains the new modules. The helper copies these into the private checkout at apps/web/src/components/frostline.
- **patches/sidebar.patch** integrates the modules into the sidebar, folder header, thread header and thread rows. The fifth file is the upstream browser test with synthetic fixtures.
- **upstream.json** pins the release tag and commit. Each pair of SHA-256 values describes a file before and after the patch, normalized to LF.
- **Temp/** is a disposable checkout and build area. Never edit the generated module copies. **dist/** is reserved for source archives.

## Local workflow

Use Python 3.10+ and run these commands from the repository root.

```sh
python -B tests/check.py
python scripts/frostline.py prepare
python scripts/frostline.py install
python scripts/frostline.py test --chrome
python scripts/frostline.py demo --chrome
python scripts/frostline.py build
python -B scripts/source_zip.py
```

Only **prepare** and commands that invoke it need the pinned checkout. The first run downloads it from the official Git origin. **install** also downloads dependencies. The Node package manager must match the pinned workspace. Without **--chrome**, browser tests require Playwright Chromium already installed for the upstream toolchain. The tests exercise demo projects in an isolated browser. **demo** replaces the two English screenshots. Review the images before packaging.

The build is for private local testing. To test a rebuild, move the previous output to a separate directory after switching away from it. Keep a known working version for rollback. The source packaging command works offline without Node and uses an explicit allowlist. It writes a ZIP and SHA-256 sidecar under **dist/**. It never uploads anything.

## Updating compatibility

1. Choose a matching upstream release. Review its LICENSE, TRADEMARK.md and desktop custom frontend guide. Keep the current patch and checkout until the new version is validated.
2. In a separate clean checkout, check the patch with **git apply --check**. Port conflicting hunks in the five sidebar files manually. Keep all backend files unchanged.
3. Refresh the integration diff against the target release using **git diff --binary -- apps/web/src/components** before copying extension modules. Check that the diff covers exactly the expected files. Update the tag, commit and normalized before/after hashes in **upstream.json** together. Never disable verification to bypass a mismatch.
4. Review the pinned Node and pnpm versions, locale API, icon imports, browser config and custom frontend loading behavior. Run the workflow above and verify drag, search, group persistence and undoing the frontend selection. Document the versions actually tested.

## Privacy and release review

Check staged files, all four screenshots, the unpacked archive and its checksum. Re-run the release checks inside the archive. Review any new assets manually. Do not copy real project lists, chat transcripts, desktop settings, paths, localStorage exports, machine-specific tooling, build artifacts, diagnostic logs, Git history or credentials. The automated checks catch common patterns and unexpected files, and cannot determine whether every piece of text is safe to share.

A public source release should include the two license files, attribution and unofficial status. Do not attach the local frontend build or a copy of the desktop application. See [NOTICE.md](NOTICE.md).
