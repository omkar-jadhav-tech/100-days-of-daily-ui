#!/usr/bin/env python3
"""Build the GitHub Pages site into --output (default: _site).

Output layout:

    _site/index.html                  portfolio dashboard (verbatim)
    _site/data/days.json              dashboard data (verbatim)
    _site/days/<slug>/...             built app for the day, plus a copy of
                                      the day's screenshots/ and images/ so
                                      the dashboard preview paths resolve

A completed day with a package.json is built with `npm run build`
(`npm ci` first when a lockfile exists). Vite builds additionally get
`--base=./`, so their assets resolve under /days/<slug>/ both on GitHub
Pages and when _site is served locally. A completed day without a
package.json is copied as static files (excluding node_modules/dist).

No workflow edit is needed when a new day is completed: every completed
entry in data/days.json is picked up automatically. Run
scripts/validate_portfolio.py first (CI does).

Usage: python3 scripts/build_pages.py [--output _site]
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

MARKER = ".portfolio-pages-build"
SLUG_RE = re.compile(r"^day-(\d{2})-[a-z0-9][a-z0-9-]*$")
IGNORE = shutil.ignore_patterns(
    "node_modules",
    "dist",
    ".git",
    "__pycache__",
    "*.pyc",
    ".env",
    ".env.*",
    "*.log",
    "*.tsbuildinfo",
)


def npm_command(args: list[str]) -> list[str]:
    npm = shutil.which("npm") or shutil.which("npm.cmd")
    if not npm:
        raise SystemExit("npm not found on PATH; install Node.js 22+ first.")
    if os.name == "nt":
        # npm is a .cmd shim on Windows; route it through cmd.exe.
        return [os.environ.get("ComSpec", "cmd.exe"), "/c", npm, *args]
    return [npm, *args]


def run(cmd: list[str], cwd: Path) -> None:
    print(f"+ {' '.join(cmd)}  (cwd={cwd})", flush=True)
    subprocess.run(cmd, cwd=cwd, check=True)


def copy_contents(src: Path, dst: Path, ignore=None) -> None:
    shutil.copytree(src, dst, dirs_exist_ok=True, ignore=ignore)


def build_day(root: Path, slug: str, dest: Path) -> None:
    src = root / "days" / slug
    dest.mkdir(parents=True, exist_ok=True)

    package_json = src / "package.json"
    if package_json.is_file():
        package = json.loads(package_json.read_text(encoding="utf-8"))
        build_script = (package.get("scripts") or {}).get("build", "")
        if not build_script:
            raise SystemExit(f"{slug}: package.json has no 'build' script.")
        if (src / "package-lock.json").is_file():
            run(npm_command(["ci", "--no-audit", "--no-fund"]), src)
        else:
            run(npm_command(["install", "--no-audit", "--no-fund"]), src)
        args = ["run", "build"]
        if "vite build" in build_script:
            last_segment = re.split(r"&&|\|\||;", build_script)[-1]
            if not re.search(r"\bvite\s+build\b", last_segment):
                raise SystemExit(
                    f"{slug}: the build script must end with the vite build "
                    "command so --base=./ is passed to Vite, not another tool."
                )
            args += ["--", "--base=./"]
        run(npm_command(args), src)
        dist = src / "dist"
        if not dist.is_dir():
            raise SystemExit(f"{slug}: build did not produce a dist/ folder.")
        copy_contents(dist, dest)
    else:
        copy_contents(src, dest, ignore=IGNORE)

    # The dashboard <img> paths point inside the day folder, so the Pages
    # artifact needs the day's own screenshots/ and images/ too.
    for sub in ("screenshots", "images"):
        sub_src = src / sub
        if sub_src.is_dir():
            copy_contents(sub_src, dest / sub)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", default="_site", help="output directory (default: _site)")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    out = Path(args.output)
    if not out.is_absolute():
        out = root / out
    out = out.resolve()

    if out == root or out.is_relative_to((root / "days").resolve()):
        parser.error(
            "--output must not be the repository root or inside the days/ folder"
        )

    if out.exists():
        if out.is_symlink():
            parser.error(
                f"{out} is a symlink; refusing to remove it. "
                "Choose a regular --output directory."
            )
        # Only ever delete a previous build this script produced, and only
        # inside the repository root (never an arbitrary external path).
        inside_root = out.is_relative_to(root)
        is_previous_build = inside_root and (out / MARKER).is_file()
        is_standard_name = inside_root and out.name in {"_site", "site"}
        if is_previous_build or is_standard_name:
            shutil.rmtree(out)
        elif any(out.iterdir()):
            parser.error(
                f"{out} already exists and was not produced by this script; "
                "remove it or choose another --output."
            )
        else:
            out.rmdir()
    out.mkdir(parents=True)
    (out / MARKER).touch()

    data = json.loads((root / "data" / "days.json").read_text(encoding="utf-8"))
    completed = [d for d in data["days"] if d.get("status") == "completed"]

    (out / "index.html").write_bytes((root / "index.html").read_bytes())
    (out / "data").mkdir(parents=True, exist_ok=True)
    (out / "data" / "days.json").write_bytes((root / "data" / "days.json").read_bytes())

    for entry in completed:
        slug = entry["slug"]
        match = SLUG_RE.match(slug or "")
        if not match or int(match.group(1)) != entry.get("day"):
            raise SystemExit(
                f"Invalid slug {slug!r} for day {entry.get('day')!r}; expected "
                "day-NN-<name> matching the day number. Run "
                "scripts/validate_portfolio.py for details."
            )
        print(f"Building {slug} ...", flush=True)
        build_day(root, slug, out / "days" / slug)

    # The marker only guards a failed/interrupted local build (so its
    # output can be cleaned on the next run); do not publish it.
    (out / MARKER).unlink(missing_ok=True)
    print(f"Done: Pages site for {len(completed)} completed day(s) written to {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
