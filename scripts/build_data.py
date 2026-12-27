#!/usr/bin/env python3
"""Build and validate data/core.json and data/exercises.json from APK 4.53 + extra lessons."""

from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = Path("/home/alfodr/.gemini/antigravity/scratch/polyglot-lessons")
OUT_DIR = ROOT / "data"

sys.path.insert(0, str(ROOT / "scripts"))
from extra_lessons import EXTRA_HTML_DOCS, EXTRA_LESSONS  # noqa: E402


def clamp_table_rowspans(html: str) -> str:
    """Clamp rowspan attributes inside HTML tables to remaining rows in the same table.

    Handles nested tables accurately so inner rows do not inflate outer rowspan limits.
    """
    token_re = re.compile(r"<(/?)(table|tr|td|th)(\b[^>]*)>", re.IGNORECASE)
    tokens = list(token_re.finditer(html))
    if not tokens:
        return html

    # Build table stack to compute each <table>'s direct <tr> count
    stack: list[dict] = []
    # Map token index -> (table_id, row_index_in_table)
    td_info: dict[int, tuple[int, int]] = {}
    table_row_counts: dict[int, int] = {}
    next_tid = 0

    for idx, m in enumerate(tokens):
        is_close = m.group(1) == "/"
        tag = m.group(2).lower()
        if tag == "table":
            if not is_close:
                tid = next_tid
                next_tid += 1
                stack.append({"id": tid, "rows": 0})
                table_row_counts[tid] = 0
            else:
                if stack:
                    t = stack.pop()
                    table_row_counts[t["id"]] = t["rows"]
        elif tag == "tr" and not is_close and stack:
            stack[-1]["rows"] += 1
        elif tag in ("td", "th") and not is_close and stack:
            td_info[idx] = (stack[-1]["id"], stack[-1]["rows"])

    # Rebuild HTML with clamped rowspan values
    rowspan_re = re.compile(r'(rowspan\s*=\s*)(["\']?)(\d+)\2', re.IGNORECASE)
    parts: list[str] = []
    cursor = 0

    for idx, m in enumerate(tokens):
        if idx not in td_info:
            continue
        attrs = m.group(3)
        rm = rowspan_re.search(attrs)
        if not rm:
            continue
        tid, current_row = td_info[idx]
        total_rows = table_row_counts.get(tid, current_row)
        max_span = max(1, total_rows - current_row + 1)
        val = int(rm.group(3))
        if val > max_span:
            new_attrs = attrs[: rm.start()] + f"{rm.group(1)}{rm.group(2)}{max_span}{rm.group(2)}" + attrs[rm.end() :]
            tag = m.group(2)
            parts.append(html[cursor : m.start()])
            parts.append(f"<{tag}{new_attrs}>")
            cursor = m.end()

    parts.append(html[cursor:])
    return "".join(parts)


def sanitize_html(raw: str) -> str:
    """Extract body and strip head/style/script/footers, fix broken tags and rowspans."""
    m = re.search(r"<body[^>]*>(.*)</body>", raw, flags=re.S | re.I)
    html = m.group(1) if m else raw

    # Remove script/style/comments
    html = re.sub(r"<!--.*?-->", "", html, flags=re.S)
    html = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.S | re.I)
    html = re.sub(r"<style\b[^>]*>.*?</style>", "", html, flags=re.S | re.I)

    # Remove footer paragraphs mentioning axidep or polyglotmobile
    html = re.sub(
        r"<p\b[^>]*>(?:(?!<p\b).)*(?:info@axidep\.ru|polyglotmobile\.ru|mailto:info@axidep)(?:(?!<p\b).)*</p>",
        "",
        html,
        flags=re.S | re.I,
    )

    # Normalize broken self-closing tags from legacy APK HTML
    html = re.sub(r"</br\s*>", "<br/>", html, flags=re.I)
    html = re.sub(r"<p\s*/>", "</p>", html, flags=re.I)

    # Drop obsolete iCloud references in help texts (keep clean offline note)
    html = html.replace("Данные синхронизируются через iCloud.", "Данные хранятся локально в браузере; поддерживается резервное копирование в JSON.")
    html = html.replace("Результаты сданных экзаменов синхронизируются через iCloud.", "Результаты сданных экзаменов сохраняются локально и входят в JSON-бэкап.")

    # Remove empty paragraphs and leading/trailing whitespace noise
    html = re.sub(r"<p\b[^>]*>\s*(?:&nbsp;)?\s*</p>", "", html, flags=re.I)
    html = clamp_table_rowspans(html)

    # Tidy indentation and blank lines while preserving spacing inside inline tags
    lines = [line.strip() for line in html.splitlines()]
    html = "\n".join(line for line in lines if line)
    return html.strip()


def convert_vocab(raw_vocab: dict) -> list[dict]:
    """Convert APK vocabulary object to compact schema defined in DATA_SCHEMA.md."""
    out = []
    for sub in raw_vocab.get("subdictionaries", []):
        groups = []
        for g in sub.get("groups", []):
            words = []
            for w in g.get("words", []):
                eng = (w.get("eng") or "").strip()
                rus = (w.get("rus") or "").strip()
                if eng or rus:
                    words.append({"e": eng, "r": rus})
            if words:
                groups.append({
                    "name": (g.get("name_rus") or "").strip(),
                    "words": words,
                })
        if groups:
            out.append({
                "id": str(sub.get("id", "")),
                "title": (sub.get("title_rus") or "").strip(),
                "groups": groups,
            })
    return out


def convert_word_bank(raw_wb: dict) -> dict:
    groups = []
    for g in raw_wb.get("groups", []):
        cleaned = [str(x).strip() for x in g if str(x).strip()]
        if cleaned:
            groups.append(cleaned)
    items = []
    for it in raw_wb.get("items", []):
        k = str(it.get("key", "")).strip()
        vs = [str(x).strip() for x in it.get("values", []) if str(x).strip()]
        if k and vs:
            items.append({"k": k, "v": vs})
    return {"groups": groups, "items": items}


def count_vocab_words(vocab: list[dict]) -> int:
    return sum(len(g["words"]) for sub in vocab for g in sub["groups"])


def check_balanced(text: str) -> str | None:
    pairs = {"[": "]", "(": ")", "{": "}"}
    closing = set(pairs.values())
    stack: list[str] = []
    for ch in text:
        if ch in pairs:
            stack.append(pairs[ch])
        elif ch in closing:
            if not stack or stack[-1] != ch:
                return f"unmatched '{ch}'"
            stack.pop()
    if stack:
        return f"unclosed {stack}"
    return None


def build() -> tuple[dict, dict]:
    lessons_raw = json.loads((SRC_DIR / "json" / "lessons.json").read_text(encoding="utf-8"))
    ref_raw = json.loads((SRC_DIR / "json" / "grammar_reference.json").read_text(encoding="utf-8"))
    extras_raw = json.loads((SRC_DIR / "json" / "extras.json").read_text(encoding="utf-8"))

    # Load and sanitize all 52 Russian HTML files
    html_docs: dict[str, str] = {}
    html_dir = SRC_DIR / "html"
    for path in sorted(html_dir.glob("*.html")):
        if path.name.endswith("_es.html"):
            continue
        key = path.stem
        html_docs[key] = sanitize_html(path.read_text(encoding="utf-8"))

    # Add authored HTML docs for L17-L22
    for key, val in EXTRA_HTML_DOCS.items():
        html_docs[key] = sanitize_html(val)

    lessons_meta: list[dict] = []
    exercises_map: dict[str, list] = {}

    # Convert L01-L16
    for l in lessons_raw:
        lid = int(l["number"])
        about_file = l.get("about_html_file") or f"lesson{lid}_about.html"
        about_key = Path(about_file).stem
        vocab = convert_vocab(l.get("vocabulary") or {})
        wb = convert_word_bank(l.get("word_bank") or {})

        exs_compact = []
        alt_count = 0
        times: set[str] = set()
        forms: set[str] = set()
        for e in l.get("exercises", []):
            eng_raw = e["eng_raw"]
            rus = e["rus"]
            meta: dict = {}
            alts = e.get("alts_raw") or []
            if alts:
                meta["a"] = list(alts)
                alt_count += len(alts)
            t = (e.get("time") or "").strip()
            if t:
                meta["t"] = t
                times.add(t)
            f = (e.get("form") or "").strip()
            if f:
                meta["f"] = f
                forms.add(f)
            if (v := (e.get("verb") or "").strip()):
                meta["v"] = v
            if (mv := (e.get("modalverb") or "").strip()):
                meta["m"] = mv
            if (adj := (e.get("adjective") or "").strip()):
                meta["j"] = adj
            if (adj13 := (e.get("lesson13adjective") or "").strip()):
                meta["j13"] = adj13
            if (h := (e.get("hint") or "").strip()):
                meta["h"] = h
            if meta:
                exs_compact.append([eng_raw, rus, meta])
            else:
                exs_compact.append([eng_raw, rus])

        exercises_map[str(lid)] = exs_compact
        lessons_meta.append({
            "id": lid,
            "name": l.get("name_ru") or f"Урок {lid}",
            "title": l.get("title_ru") or "",
            "source": "4.53",
            "about_html_key": about_key,
            "exercise_count": len(exs_compact),
            "alt_count": alt_count,
            "word_count": count_vocab_words(vocab),
            "available_times": sorted(times),
            "available_forms": sorted(forms),
            "vocabulary": vocab,
            "word_bank": wb,
        })

    # Append authored L17-L22
    for el in EXTRA_LESSONS:
        lid = int(el["id"])
        exs = el["exercises"]
        times = sorted({e[2]["t"] for e in exs if len(e) > 2 and e[2].get("t")})
        forms = sorted({e[2]["f"] for e in exs if len(e) > 2 and e[2].get("f")})
        alt_count = sum(len(e[2].get("a", [])) for e in exs if len(e) > 2)
        exercises_map[str(lid)] = exs
        lessons_meta.append({
            "id": lid,
            "name": el["name"],
            "title": el["title"],
            "source": el["source"],
            "about_html_key": el["about_html_key"],
            "exercise_count": len(exs),
            "alt_count": alt_count,
            "word_count": count_vocab_words(el["vocabulary"]),
            "available_times": times,
            "available_forms": forms,
            "vocabulary": el["vocabulary"],
            "word_bank": el["word_bank"],
        })

    # Compact reference tables
    reference = {
        "verbs": [
            {
                "base": v["base"],
                "s": v.get("present_3sg", ""),
                "past": v.get("past", ""),
                "v3": v.get("participle", ""),
                "ing": v.get("ing", ""),
                "rus": v.get("rus", ""),
            }
            for v in ref_raw.get("verbs", [])
        ],
        "verb_like": [
            {
                "base": v["base"],
                "s": v.get("present_3sg", ""),
                "past": v.get("past", ""),
                "rus": v.get("rus", ""),
                "tenses": v.get("tenses", {}),
            }
            for v in ref_raw.get("verb_like", [])
        ],
        "modal_verbs": [
            {
                "base": m["base"],
                "form1": m.get("form1", m["base"]),
                "rus": m.get("rus", ""),
                "present": m.get("present", {}),
            }
            for m in ref_raw.get("modal_verbs", [])
        ],
        "adjectives": [
            {
                "name": a["name"],
                "abs": [a["absolute"]["Eng"], a["absolute"]["Rus"]],
                "cmp": [a["comparative"]["Eng"], a["comparative"]["Rus"]],
                "sup": [a["superlative"]["Eng"], a["superlative"]["Rus"]],
            }
            for a in ref_raw.get("adjectives", [])
        ],
        "lesson13_adjectives": [
            {
                "name": a["name"],
                "eng": a["absolute"]["Eng"],
                "rus": a["absolute"]["Rus"],
            }
            for a in ref_raw.get("lesson13_adjectives", [])
        ],
        "pronouns": [
            {
                "name": p["name"],
                "qty": p.get("quantity", ""),
                "nom": [p["nominative"]["Eng"], p["nominative"]["Rus"]],
                "gen": [p["genitive"]["Eng"], p["genitive"]["Rus"]],
                "dat": [p["dative"]["Eng"], p["dative"]["Rus"]],
            }
            for p in ref_raw.get("pronouns", [])
        ],
        "synonyms": [
            {"key": s["key"], "values": s.get("synonyms", [])}
            for s in ref_raw.get("synonyms", [])
        ],
        "day_phrases": [
            {"eng": d["eng"], "rus": d["rus"]}
            for d in extras_raw.get("day_phrases", [])
        ],
        "quotes": [
            {"eng": q["eng"], "rus": q["rus"]}
            for q in extras_raw.get("quotes", [])
        ],
    }

    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    core = {
        "schema_version": 1,
        "generated_at": generated_at,
        "lessons": lessons_meta,
        "html_docs": html_docs,
        "reference": reference,
    }
    exercises = {
        "schema_version": 1,
        "lessons": exercises_map,
    }
    return core, exercises


def validate(core: dict, exercises: dict) -> list[str]:
    errors: list[str] = []
    lessons = core["lessons"]
    html_docs = core["html_docs"]
    ref = core["reference"]

    if len(lessons) != 22:
        errors.append(f"Expected 22 lessons, got {len(lessons)}")

    apk_ex_total = 0
    apk_alt_total = 0
    extra_ex_total = 0
    apk_words = 0
    extra_words = 0

    for l in lessons:
        lid = str(l["id"])
        if l["about_html_key"] not in html_docs:
            errors.append(f"L{lid}: missing about_html_key '{l['about_html_key']}'")
        exs = exercises["lessons"].get(lid, [])
        if len(exs) != l["exercise_count"]:
            errors.append(f"L{lid}: exercise_count mismatch ({len(exs)} != {l['exercise_count']})")

        if l["source"] == "4.53":
            apk_ex_total += len(exs)
            apk_alt_total += l["alt_count"]
            apk_words += l["word_count"]
        else:
            extra_ex_total += len(exs)
            extra_words += l["word_count"]

        for idx, e in enumerate(exs):
            eng_raw = e[0]
            if (err := check_balanced(eng_raw)):
                errors.append(f"L{lid}[{idx}] DSL error ({err}): {eng_raw}")
            if len(e) > 2:
                meta = e[2]
                for a_idx, alt in enumerate(meta.get("a", [])):
                    if (err := check_balanced(alt)):
                        errors.append(f"L{lid}[{idx}] alt[{a_idx}] DSL error ({err}): {alt}")
                h = meta.get("h")
                if h and h not in html_docs:
                    errors.append(f"L{lid}[{idx}]: missing hint '{h}'")

    # Verify APK 4.53 exact baseline counts
    if apk_ex_total != 8864:
        errors.append(f"Expected 8864 APK exercises, got {apk_ex_total}")
    if apk_alt_total != 1036:
        errors.append(f"Expected 1036 APK alt answers, got {apk_alt_total}")
    if apk_words != 691:
        errors.append(f"Expected 691 APK vocab words, got {apk_words}")

    # Verify reference counts
    expected_ref = {
        "verbs": 55,
        "verb_like": 2,
        "modal_verbs": 3,
        "adjectives": 27,
        "lesson13_adjectives": 9,
        "pronouns": 6,
        "synonyms": 94,
        "day_phrases": 150,
        "quotes": 28,
    }
    for k, exp in expected_ref.items():
        got = len(ref.get(k, []))
        if got != exp:
            errors.append(f"reference.{k}: expected {exp}, got {got}")

    # Verify sanitized HTML has no scripts, styles, or Axidep footers
    for k, h in html_docs.items():
        if re.search(r"<script\b|<style\b", h, re.I):
            errors.append(f"html_docs['{k}'] contains <script> or <style>")
        if re.search(r"info@axidep\.ru|polyglotmobile\.ru", h, re.I):
            errors.append(f"html_docs['{k}'] still contains legacy footer")
        if re.search(r"</br>|<p\s*/>", h, re.I):
            errors.append(f"html_docs['{k}'] still contains broken </br> or <p/> tag")

    print(
        f"Summary: {len(lessons)} lessons | "
        f"APK L1-16: {apk_words} words, {apk_ex_total} exercises, {apk_alt_total} alts | "
        f"Extra L17-22: {extra_words} words, {extra_ex_total} exercises | "
        f"Total: {apk_words + extra_words} words, {apk_ex_total + extra_ex_total} exercises | "
        f"HTML docs: {len(html_docs)}"
    )
    return errors


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Validate existing JSON files in data/ without rewriting")
    args = parser.parse_args()

    if args.check:
        core_path = OUT_DIR / "core.json"
        ex_path = OUT_DIR / "exercises.json"
        if not core_path.exists() or not ex_path.exists():
            print("Missing data/core.json or data/exercises.json", file=sys.stderr)
            return 1
        core = json.loads(core_path.read_text(encoding="utf-8"))
        exercises = json.loads(ex_path.read_text(encoding="utf-8"))
    else:
        core, exercises = build()
        OUT_DIR.mkdir(parents=True, exist_ok=True)
        core_bytes = json.dumps(core, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        ex_bytes = json.dumps(exercises, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        (OUT_DIR / "core.json").write_bytes(core_bytes)
        (OUT_DIR / "exercises.json").write_bytes(ex_bytes)
        print(f"Wrote data/core.json ({len(core_bytes):,} bytes) and data/exercises.json ({len(ex_bytes):,} bytes)")

    errors = validate(core, exercises)
    if errors:
        print(f"Validation FAILED with {len(errors)} error(s):", file=sys.stderr)
        for err in errors[:30]:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("Validation PASSED (0 errors).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
