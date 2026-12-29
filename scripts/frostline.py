"""Build the sidebar in a dedicated, version-pinned checkout. No desktop access."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess


ROOT = Path(__file__).resolve().parents[1]
LOCK = json.loads((ROOT / "upstream.json").read_text(encoding="utf-8"))
WORK = ROOT / "Temp" / LOCK["tag"]
UPSTREAM = "https://github.com/pingdotgg/t3code.git"
MODULES = ("ProjectGroups.tsx", "ProjectDot.tsx", "WorkingRing.tsx", "initials.ts", "labels.ts", "sidebar.css")


def run(args, cwd, **env):
    subprocess.run([str(x) for x in args], cwd=cwd, check=True, env={**os.environ, **env})


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def fingerprint(path):
    return hashlib.sha256(path.read_text(encoding="utf-8").encode()).hexdigest()


def checkout():
    repo = WORK / "upstream"
    require(repo.resolve() == repo, "Refusing a redirected workspace.")
    if not repo.exists():
        WORK.mkdir(parents=True, exist_ok=True)
        run(["git", "-c", "core.autocrlf=false", "clone", "--depth=1", "--branch",
             LOCK["tag"], "--single-branch", UPSTREAM, repo], WORK)
    rev = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=repo, text=True).strip()
    require(rev == LOCK["commit"], "Wrong revision. Use a fresh version directory.")
    return repo


def apply(repo):
    patch = ROOT / "patches/sidebar.patch"
    paths = [(repo / rel, hashes) for rel, hashes in LOCK["files"].items()]
    target = repo / "apps/web/src/components/frostline"
    require(all(p.resolve() == p for p, _ in paths) and target.resolve() == target,
            "Refusing redirected sources.")
    if not all(fingerprint(p) == hashes[1] for p, hashes in paths):
        require(all(fingerprint(p) == hashes[0] for p, hashes in paths),
                "Unexpected source changes. Keep local edits and use a clean checkout.")
        run(["git", "apply", "--check", patch], repo)
        run(["git", "apply", patch], repo)
    require(all(fingerprint(p) == hashes[1] for p, hashes in paths), "Patch verification failed.")
    target.mkdir(exist_ok=True)
    for name in MODULES:
        dest = target / name
        require(dest.resolve() == dest, "Refusing redirected module.")
        shutil.copyfile(ROOT / "src" / name, dest)


def execute(repo, action, chrome=False):
    apply(repo)
    web = repo / "apps/web"
    if action == "prepare":
        return
    if action == "install":
        run(["pnpm.cmd" if os.name == "nt" else "pnpm", "--filter", "@t3tools/web...",
             "install", "--frozen-lockfile", "--ignore-scripts"], repo)
        return
    vp = repo / "node_modules/vite-plus/bin/vp"
    require(vp.is_file(), "Run install first.")
    cmd = ["node", vp]
    env = dict(APP_VERSION=LOCK["tag"][1:], VITE_HTTP_URL="", VITE_WS_URL="")
    if action == "build":
        output = WORK / "frontend"
        require(output.resolve() == output and not output.exists(),
                "Build output exists. Move it aside before rebuilding.")
        run(cmd + ["build", "--outDir", output], web, **env)
        require((output / "index.html").is_file(), "Missing entry point.")
        shutil.copyfile(ROOT / "LICENSE", output / "LICENSE")
        print(output)
        return
    config = web / "frostline.test.config.ts"
    args = ["test", "run"]
    if chrome:
        original = (web / "vite.config.ts").read_text(encoding="utf-8")
        require("provider: playwright()," in original, "Review the browser provider.")
        with config.open("x", encoding="utf-8") as f:
            f.write(original.replace("provider: playwright(),",
                                    'provider: playwright({launchOptions:{channel:"chrome"}}),'))
        args.extend(["--config", config.name])
    try:
        run(cmd + args + ["src/components/Sidebar.browser.test.tsx", "-t",
                          "frostline groups|sidebar header new thread"], web,
            VITE_FROSTLINE_DEMO="1" if action == "demo" else "0", **env)
    finally:
        if chrome:
            config.unlink()
    if action == "demo":
        for name in ("sidebar.png", "group.png"):
            shutil.copyfile(web / "src/components/output/playwright" / name, ROOT / "screenshots" / name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["prepare", "install", "test", "demo", "build"])
    parser.add_argument("--chrome", action="store_true", help="Run tests in installed Chrome")
    opts = parser.parse_args()
    execute(checkout(), opts.action, opts.chrome)

