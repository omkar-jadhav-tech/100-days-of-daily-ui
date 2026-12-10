#!/usr/bin/env python3
"""Validate the 100-days-of-daily-ui portfolio structure and data/days.json.

Rules enforced (see README.md):
- data/days.json lists days 1..100 exactly once, in order.
- Every completed day is self-contained under days/<slug>/ with its own
  README.md, screenshots/preview.png and images/ folder.
- The dashboard screenshot for a completed day is exactly
  days/<slug>/screenshots/preview.png (there is deliberately no central
  root-level assets/ folder).
- Upcoming days have no slug, links or screenshot yet.
- Live-demo / source / README links for a completed day point at that day.

Usage: python3 scripts/validate_portfolio.py [repo-root]
Exit code 0 when valid, 1 when any check fails.
"""

import json
import re
import sys
from pathlib import Path

SLUG_RE = re.compile(r"^day-(\d{2})-[a-z0-9][a-z0-9-]*$")
REPO_URL = "https://github.com/omkar-jadhav-tech/100-days-of-daily-ui"
COMPLETED = "completed"
UPCOMING = "upcoming"


def main() -> int:
    root = (
        Path(sys.argv[1]).resolve()
        if len(sys.argv) > 1
        else Path(__file__).resolve().parent.parent
    )
    errors: list[str] = []

    def check(condition: bool, message: str) -> None:
        if not condition:
            errors.append(message)

    check(
        not (root / "assets").exists(),
        "root assets/ folder must not exist; every day is self-contained "
        "under days/<slug>/ (screenshots/ and images/ live inside each day)",
    )

    data_path = root / "data" / "days.json"
    check(data_path.is_file(), "data/days.json is missing")
    if not data_path.is_file():
        for error in errors:
            print(f"ERROR: {error}")
        return 1

    try:
        data = json.loads(data_path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        print(f"ERROR: data/days.json is not valid JSON: {exc}")
        return 1

    total = data.get("totalDays")
    check(total == 100, f"data/days.json: totalDays must be 100, got {total!r}")
    days = data.get("days")
    check(isinstance(days, list), "data/days.json: 'days' must be a list")
    if not isinstance(days, list):
        for error in errors:
            print(f"ERROR: {error}")
        return 1
    check(
        len(days) == total,
        f"data/days.json: expected {total} entries, got {len(days)}",
    )

    completed = 0
    for index, entry in enumerate(days, start=1):
        where = f"data/days.json entry #{index}"
        if not isinstance(entry, dict):
            errors.append(f"{where}: entry must be an object")
            continue

        check(
            entry.get("day") == index,
            f"{where}: expected day={index}, got {entry.get('day')!r}",
        )
        status = entry.get("status")
        check(
            status in (COMPLETED, UPCOMING),
            f"Day {index}: status must be 'completed' or 'upcoming', got {status!r}",
        )

        if status == UPCOMING:
            for field in (
                "slug",
                "title",
                "description",
                "updatedAt",
                "screenshot",
                "liveDemo",
                "source",
                "readme",
                "figma",
                "previewAlt",
            ):
                check(
                    entry.get(field) is None,
                    f"Day {index}: upcoming entry must have {field}=null, "
                    f"got {entry.get(field)!r}",
                )
            check(
                entry.get("tech") == [] and entry.get("tags") == [],
                f"Day {index}: upcoming entry must have empty tech/tags lists",
            )
            continue

        if status != COMPLETED:
            continue
        completed += 1

        slug = entry.get("slug") or ""
        match = SLUG_RE.match(slug)
        check(
            bool(match),
            f"Day {index}: slug {slug!r} must match day-NN-<name>",
        )
        if match:
            check(
                int(match.group(1)) == index,
                f"Day {index}: slug number {match.group(1)} does not match day {index}",
            )

        folder = root / "days" / slug
        check(folder.is_dir(), f"Day {index}: folder days/{slug}/ is missing")
        check(
            (folder / "README.md").is_file(),
            f"Day {index}: days/{slug}/README.md is missing",
        )
        check(
            (folder / "screenshots" / "preview.png").is_file(),
            f"Day {index}: days/{slug}/screenshots/preview.png is missing",
        )
        check(
            (folder / "images").is_dir(),
            f"Day {index}: days/{slug}/images/ folder is missing",
        )

        expected_screenshot = f"days/{slug}/screenshots/preview.png"
        check(
            entry.get("screenshot") == expected_screenshot,
            f"Day {index}: screenshot must be {expected_screenshot!r}, "
            f"got {entry.get('screenshot')!r}",
        )
        check(
            entry.get("liveDemo") == f"days/{slug}/",
            f"Day {index}: liveDemo must be 'days/{slug}/', "
            f"got {entry.get('liveDemo')!r}",
        )
        check(
            entry.get("source") == f"{REPO_URL}/tree/main/days/{slug}",
            f"Day {index}: source must be {REPO_URL}/tree/main/days/{slug}, "
            f"got {entry.get('source')!r}",
        )
        check(
            entry.get("readme") == f"{REPO_URL}/blob/main/days/{slug}/README.md",
            f"Day {index}: readme must be {REPO_URL}/blob/main/days/{slug}/README.md, "
            f"got {entry.get('readme')!r}",
        )
        # Optional Figma link: null when no public design URL could be
        # recovered, otherwise it must be a figma.com design or proto URL.
        figma = entry.get("figma")
        check(
            figma is None
            or (isinstance(figma, str)
                and bool(re.fullmatch(
                    r"https://www\.figma\.com/(design|proto)/[A-Za-z0-9]+([/?#][^\s]*)?",
                    figma))),
            f"Day {index}: figma must be null or a figma.com design/proto URL, got {figma!r}",
        )
        for field in ("title", "description", "previewAlt", "updatedAt"):
            value = entry.get(field)
            check(
                isinstance(value, str) and bool(value.strip()),
                f"Day {index}: {field} must be a non-empty string "
                "for a completed entry",
            )
        check(
            isinstance(entry.get("tech"), list) and bool(entry.get("tech")),
            f"Day {index}: tech must be a non-empty list",
        )
        check(
            isinstance(entry.get("tags"), list) and bool(entry.get("tags")),
            f"Day {index}: tags must be a non-empty list",
        )

        for field in ("screenshots", "images"):
            values = entry.get(field) or []
            check(
                isinstance(values, list),
                f"Day {index}: {field} must be a list",
            )
            if not isinstance(values, list):
                continue
            for rel in values:
                check(
                    isinstance(rel, str) and rel.startswith(f"days/{slug}/{field}/"),
                    f"Day {index}: {field} file must live inside "
                    f"days/{slug}/{field}/, got {rel!r}",
                )
                check(
                    isinstance(rel, str) and (root / rel).is_file(),
                    f"Day {index}: {field} file is missing: {rel}",
                )

    if errors:
        print(f"FAIL: {len(errors)} problem(s) found:")
        for error in errors:
            print(f"  - {error}")
        return 1

    upcoming = total - completed if isinstance(total, int) else 0
    print(
        f"OK: {total} entries ({completed} completed, {upcoming} upcoming); "
        "all completed days are self-contained."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
