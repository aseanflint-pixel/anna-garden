#!/usr/bin/env python3
"""Rebuild assets/parent/topic-index.json from the grade pages. Does not edit question banks."""
import json, re, pathlib
root = pathlib.Path(__file__).resolve().parents[1]
files = {"P1": "p1.html", "P2": "p2.html", "P3": "p3.html", "P4": "index.html", "P5": "p5.html", "P6": "p6.html"}
head = re.compile(r'\{\s*"topic_id":\s*"(P\d-[A-Z]+-[^"]+)",\s*"subject_id":\s*"([^"]+)"')
name_en = re.compile(r'"name_en":\s*"((?:\\.|[^"\\])*)"')
name_zh = re.compile(r'"name_zh":\s*"((?:\\.|[^"\\])*)"')
out = []
for grade, fn in files.items():
    text = (root / fn).read_text(encoding="utf-8")
    seen = set()
    for m in head.finditer(text):
        tid, sub = m.group(1), m.group(2)
        if tid in seen:
            continue
        window = text[m.end():m.end() + 900]
        em, zm = name_en.search(window), name_zh.search(window)
        if not em or not zm:
            continue
        seen.add(tid)
        out.append({
            "id": tid, "grade": grade, "subject": sub,
            "name_en": json.loads('"' + em.group(1) + '"'),
            "name_zh": json.loads('"' + zm.group(1) + '"'),
        })
dest = root / "assets" / "parent" / "topic-index.json"
dest.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(out), "topics ->", dest)
