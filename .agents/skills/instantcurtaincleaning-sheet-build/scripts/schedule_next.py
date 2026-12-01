#!/usr/bin/env python3
"""
Inspect the Instant Curtain Cleaning build schedule from the Google Sheet manifest
and print full page prompts for the next scheduled pages to build.

Usage:
  python .agents/skills/instantcurtaincleaning-sheet-build/scripts/schedule_next.py --summary
  python .agents/skills/instantcurtaincleaning-sheet-build/scripts/schedule_next.py --date 2026-12-01
  python .agents/skills/instantcurtaincleaning-sheet-build/scripts/schedule_next.py --wave "Wave 1" --next 10
  python .agents/skills/instantcurtaincleaning-sheet-build/scripts/schedule_next.py --id C0018
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[4]
SKILL_DIR = pathlib.Path(__file__).resolve().parents[1]
MANIFEST_CSV = SKILL_DIR / "references" / "sheet-pages-manifest.csv"
ALL_PAGES_CSV = ROOT / "data" / "all_pages.csv"


def is_built(url: str) -> bool:
    if url == "/":
        return (ROOT / "index.html").exists()
    return (ROOT / url.strip("/") / "index.html").exists()


def parse_sheet_date(s: str) -> dt.date | None:
    s = s.strip()
    if not s:
        return None
    for fmt in ("%a %d %b %Y", "%Y-%m-%d"):
        try:
            return dt.datetime.strptime(s, fmt).date()
        except ValueError:
            continue
    return None


def main() -> int:
    ap = argparse.ArgumentParser(description="Inspect build schedule and next unbuilt pages.")
    ap.add_argument("--summary", action="store_true", help="Print built vs pending counts per wave and type.")
    ap.add_argument("--date", help="Filter scheduled pages up to YYYY-MM-DD (inclusive).")
    ap.add_argument("--wave", help="Filter by Build wave (e.g. 'Core launch', 'Wave 1', 'Dec').")
    ap.add_argument("--next", type=int, default=10, help="Number of next unbuilt pages to list (default: 10).")
    ap.add_argument("--id", help="Show full S1..S9 prompt from data/all_pages.csv for a specific page ID (e.g. C0018).")
    args = ap.parse_args()

    with MANIFEST_CSV.open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))

    if args.id:
        target = args.id.strip().upper()
        with ALL_PAGES_CSV.open(encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                if r.get("ID", "").strip().upper() == target:
                    mrow = next((m for m in rows if m["ID"] == target), {})
                    print(f"=== {target}: {r['URL']} ({r['Page type']}) ===")
                    print(f"Wave: {r['Build wave']} | Status: {r['Status']} | Order: {mrow.get('Publish order')} | Date: {mrow.get('Publish date')}")
                    print(f"H1: {r['H1']}")
                    print(f"SEO title: {r['SEO title']}")
                    print(f"Meta description: {r['Meta description']}")
                    for s in [f"S{i}" for i in range(1, 10)]:
                        if r.get(s, "").strip():
                            print(f"{s}: {r[s].strip()}")
                    if r.get("Local note", "").strip():
                        print(f"LOCAL NOTE: {r['Local note'].strip()}")
                    if r.get("JSON-LD schema", "").strip():
                        print(f"JSON-LD: {r['JSON-LD schema'].strip()}")
                    return 0
        print(f"ID {target} not found in {ALL_PAGES_CSV}", file=sys.stderr)
        return 1

    if args.summary:
        by_wave: dict[str, list[int]] = {}
        by_type: dict[str, list[int]] = {}
        for r in rows:
            built = 1 if is_built(r["URL"]) else 0
            wv = r["Build wave"] or "(none)"
            pt = r["Page type"] or "(none)"
            by_wave.setdefault(wv, [0, 0])
            by_wave[wv][0] += built
            by_wave[wv][1] += 1
            by_type.setdefault(pt, [0, 0])
            by_type[pt][0] += built
            by_type[pt][1] += 1
        print("=== Built vs Scheduled by Page Type ===")
        for pt, (b, tot) in by_type.items():
            print(f"  {pt:16s}: {b:4d} / {tot:4d} built")
        print("=== Built vs Scheduled by Wave ===")
        for wv, (b, tot) in by_wave.items():
            print(f"  {wv:16s}: {b:4d} / {tot:4d} built")
        return 0

    cutoff = parse_sheet_date(args.date) if args.date else None
    pending = []
    for r in rows:
        if is_built(r["URL"]):
            continue
        if args.wave and r["Build wave"].lower() != args.wave.lower():
            continue
        if cutoff is not None:
            d = parse_sheet_date(r["Publish date"])
            if d is None or d > cutoff:
                continue
        pending.append(r)

    print(f"Pending unbuilt scheduled pages matching filter: {len(pending)}")
    for r in pending[: args.next]:
        print(
            f"#{r['Publish order']:>4s} | {r['Publish date']:14s} | {r['Build wave']:12s} | {r['ID']:6s} | {r['Page type']:12s} | {r['URL']}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
