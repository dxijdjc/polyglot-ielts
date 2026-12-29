#!/usr/bin/env python3
"""Assemble and validate data/core.uk.json and data/exercises.uk.json from Ukrainian translation shards."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
SHARDS_DIR = Path("/home/alfodr/.gemini/antigravity/brain/204eb1c6-67b1-45f5-b974-5991ca4b023c/scratch/uk_shards")

EX_SHARDS = [
    ("ex_1a.tsv", "ex_1a.uk.tsv"),
    ("ex_1b.tsv", "ex_1b.uk.tsv"),
    ("ex_23.tsv", "ex_23.uk.tsv"),
    ("ex_45.tsv", "ex_45.uk.tsv"),
    ("ex_67.tsv", "ex_67.uk.tsv"),
    ("ex_89.tsv", "ex_89.uk.tsv"),
    ("ex_1012.tsv", "ex_1012.uk.tsv"),
    ("ex_1316.tsv", "ex_1316.uk.tsv"),
    ("ex_1722.tsv", "ex_1722.uk.tsv"),
]


def load_tsv_map(src_path: Path, uk_path: Path) -> dict[str, str]:
    src_lines = [line for line in src_path.read_text(encoding="utf-8").splitlines() if line.strip()]
    uk_lines = [line for line in uk_path.read_text(encoding="utf-8").splitlines() if line.strip()]
    if len(src_lines) != len(uk_lines):
        raise ValueError(f"{uk_path.name}: line count mismatch ({len(uk_lines)} != {len(src_lines)})")
    out: dict[str, str] = {}
    for idx, (s_line, u_line) in enumerate(zip(src_lines, uk_lines), start=1):
        s_id = s_line.split("\t", 1)[0]
        parts = u_line.split("\t", 1)
        if len(parts) != 2:
            raise ValueError(f"{uk_path.name}:{idx}: missing tab separator")
        u_id, u_text = parts[0].strip(), parts[1].strip()
        if u_id != s_id:
            raise ValueError(f"{uk_path.name}:{idx}: ID mismatch ({u_id} != {s_id})")
        if not u_text:
            raise ValueError(f"{uk_path.name}:{idx}: empty Ukrainian translation for {u_id}")
        out[u_id] = u_text
    return out


def build_uk() -> tuple[dict, dict]:
    core_src = json.loads((DATA_DIR / "core.json").read_text(encoding="utf-8"))
    ex_src = json.loads((DATA_DIR / "exercises.json").read_text(encoding="utf-8"))

    meta_uk = json.loads((SHARDS_DIR / "core_meta_uk.json").read_text(encoding="utf-8"))
    html1 = json.loads((SHARDS_DIR / "html_part1_uk.json").read_text(encoding="utf-8"))
    html2 = json.loads((SHARDS_DIR / "html_part2_uk.json").read_text(encoding="utf-8"))

    html_docs_uk = {}
    html_docs_uk.update(html1)
    html_docs_uk.update(html2)

    lessons_uk = {}
    for l in meta_uk["lessons"]:
        lessons_uk[str(l["id"])] = {
            "name": l["name"],
            "title": l["title"],
            "vocabulary": l["vocabulary"],
        }

    ref_meta = meta_uk["reference"]
    ref_uk = {
        "verbs": {v["base"]: v["rus"] for v in ref_meta["verbs"]},
        "verb_like": {
            v["base"]: {"rus": v["rus"], "tenses": v["tenses"]}
            for v in ref_meta["verb_like"]
        },
        "modal_verbs": {
            m["base"]: {"rus": m["rus"], "present": m["present"]}
            for m in ref_meta["modal_verbs"]
        },
        "adjectives": {
            a["name"]: {"abs": a["abs"][1], "cmp": a["cmp"][1], "sup": a["sup"][1]}
            for a in ref_meta["adjectives"]
        },
        "lesson13_adjectives": {
            a["name"]: a["rus"] for a in ref_meta["lesson13_adjectives"]
        },
        "pronouns": {
            p["name"]: {"nom": p["nom"][1], "gen": p["gen"][1], "dat": p["dat"][1]}
            for p in ref_meta["pronouns"]
        },
        "day_phrases": [d["rus"] for d in ref_meta["day_phrases"]],
        "quotes": [q["rus"] for q in ref_meta["quotes"]],
    }

    ex_uk_map: dict[str, str] = {}
    for src_name, uk_name in EX_SHARDS:
        ex_uk_map.update(load_tsv_map(SHARDS_DIR / src_name, SHARDS_DIR / uk_name))

    ex_lessons_uk: dict[str, list[str]] = {}
    for lid, items in ex_src["lessons"].items():
        arr = []
        for idx in range(len(items)):
            k = f"{lid}:{idx}"
            if k not in ex_uk_map:
                raise ValueError(f"Missing Ukrainian exercise translation for {k}")
            arr.append(ex_uk_map[k])
        ex_lessons_uk[str(lid)] = arr

    core_uk = {
        "schema_version": 1,
        "lessons": lessons_uk,
        "html_docs": html_docs_uk,
        "reference": ref_uk,
    }
    exercises_uk = {
        "schema_version": 1,
        "lessons": ex_lessons_uk,
    }
    return core_uk, exercises_uk


def validate_uk(core_uk: dict, exercises_uk: dict) -> list[str]:
    core_src = json.loads((DATA_DIR / "core.json").read_text(encoding="utf-8"))
    ex_src = json.loads((DATA_DIR / "exercises.json").read_text(encoding="utf-8"))
    errors: list[str] = []

    # Lessons & vocabulary counts
    for l in core_src["lessons"]:
        lid = str(l["id"])
        lu = core_uk.get("lessons", {}).get(lid)
        if not lu:
            errors.append(f"Missing lesson {lid} in core.uk.json")
            continue
        if not lu.get("title"):
            errors.append(f"Empty title for lesson {lid}")
        src_wc = sum(len(g["words"]) for s in l["vocabulary"] for g in s["groups"])
        uk_wc = sum(len(g["words"]) for s in lu.get("vocabulary", []) for g in s.get("groups", []))
        if src_wc != uk_wc:
            errors.append(f"Lesson {lid} vocab word count mismatch ({uk_wc} != {src_wc})")

    # HTML docs & placeholders
    for k, src_html in core_src["html_docs"].items():
        uk_html = core_uk.get("html_docs", {}).get(k)
        if not uk_html:
            errors.append(f"Missing html_doc '{k}'")
            continue
        if re.search(r"<script\b|<style\b", uk_html, re.I):
            errors.append(f"html_doc '{k}' contains <script> or <style>")
        src_ph = set(re.findall(r"\$[A-Za-z0-9_]+", src_html))
        uk_ph = set(re.findall(r"\$[A-Za-z0-9_]+", uk_html))
        missing_ph = src_ph - uk_ph
        if missing_ph:
            errors.append(f"html_doc '{k}' missing placeholders: {sorted(missing_ph)}")

    # Reference counts
    ref_src = core_src["reference"]
    ref_uk = core_uk.get("reference", {})
    for v in ref_src["verbs"]:
        if not ref_uk.get("verbs", {}).get(v["base"]):
            errors.append(f"Missing verb '{v['base']}'")
    for a in ref_src["adjectives"]:
        if a["name"] not in ref_uk.get("adjectives", {}):
            errors.append(f"Missing adjective '{a['name']}'")
    for a in ref_src["lesson13_adjectives"]:
        if a["name"] not in ref_uk.get("lesson13_adjectives", {}):
            errors.append(f"Missing L13 adjective '{a['name']}'")
    for p in ref_src["pronouns"]:
        if p["name"] not in ref_uk.get("pronouns", {}):
            errors.append(f"Missing pronoun '{p['name']}'")
    if len(ref_uk.get("day_phrases", [])) != len(ref_src["day_phrases"]):
        errors.append("day_phrases length mismatch")
    if len(ref_uk.get("quotes", [])) != len(ref_src["quotes"]):
        errors.append("quotes length mismatch")

    # Exercises
    total_ex = 0
    for lid, items in ex_src["lessons"].items():
        uk_arr = exercises_uk.get("lessons", {}).get(lid, [])
        if len(uk_arr) != len(items):
            errors.append(f"Lesson {lid} exercise count mismatch ({len(uk_arr)} != {len(items)})")
        for i, s in enumerate(uk_arr):
            if not isinstance(s, str) or not s.strip():
                errors.append(f"Lesson {lid}[{i}] empty Ukrainian text")
        total_ex += len(uk_arr)

    print(f"UK Summary: {len(core_uk.get('lessons', {}))} lessons, {len(core_uk.get('html_docs', {}))} HTML docs, {total_ex} exercises")
    return errors


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()

    if args.check:
        core_uk = json.loads((DATA_DIR / "core.uk.json").read_text(encoding="utf-8"))
        exercises_uk = json.loads((DATA_DIR / "exercises.uk.json").read_text(encoding="utf-8"))
    else:
        core_uk, exercises_uk = build_uk()
        core_bytes = json.dumps(core_uk, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        ex_bytes = json.dumps(exercises_uk, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        (DATA_DIR / "core.uk.json").write_bytes(core_bytes)
        (DATA_DIR / "exercises.uk.json").write_bytes(ex_bytes)
        print(f"Wrote data/core.uk.json ({len(core_bytes):,} B) and data/exercises.uk.json ({len(ex_bytes):,} B)")

    errs = validate_uk(core_uk, exercises_uk)
    if errs:
        print(f"Validation FAILED ({len(errs)} errors):", file=sys.stderr)
        for e in errs[:30]:
            print(f"  - {e}", file=sys.stderr)
        return 1
    print("UK Validation PASSED (0 errors).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
