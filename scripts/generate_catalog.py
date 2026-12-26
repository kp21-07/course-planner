#!/usr/bin/env python3
"""
Parses IIT Palakkad UG course Excel spreadsheets from:
  - src/data/Programme- wise Courses       (Odd Sem: Aug-Dec 2026)
  - src/data/Programme-wise Courses_JM 2027 (Even Sem: Jan-May 2027)

Generates src/data/courseCatalog.json with PME, OE, HSE, and SME courses
for all UG branches (CE, CSE, DS, EE, ME). Ignores semester availability
restrictions (e.g., "Sem VII only", "S6/S8") per user requirement.
"""

import json
import os
import re
import zipfile
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "src", "data")
OUT_PATH = os.path.join(DATA_DIR, "courseCatalog.json")

TERM_SOURCES = [
    ("Odd", os.path.join(DATA_DIR, "Programme- wise Courses")),
    ("Even", os.path.join(DATA_DIR, "Programme-wise Courses_JM 2027")),
]

BRANCH_FILES = [
    ("CE", "02_UG_CE"),
    ("CSE", "03_UG_CSE"),
    ("DS", "04_UG_DS"),
    ("EE", "05_UG_EE"),
    ("ME", "06_UG_ME"),
]

COMMON_SHEETS = [
    ("SME", "SME"),
    ("HSE", "HSE"),
    ("GCEOE", "OE"),
]

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def col_to_idx(ref):
    letters = "".join(ch for ch in ref if ch.isalpha())
    idx = 0
    for ch in letters:
        idx = idx * 26 + (ord(ch.upper()) - ord("A") + 1)
    return idx - 1


def clean_str(val):
    if not val:
        return ""
    s = re.sub(r"\s+", " ", str(val)).strip()
    return s


def parse_credits(raw_ltpc):
    s = clean_str(raw_ltpc)
    if not s:
        return "-", 3.0
    # Fix typo like "3-0-03" -> "3-0-0-3"
    m = re.match(r"^(\d)-(\d)-(\d)(\d)$", s)
    if m:
        s = f"{m.group(1)}-{m.group(2)}-{m.group(3)}-{m.group(4)}"
    if "-" in s:
        parts = [p.strip() for p in s.split("-") if p.strip()]
        try:
            cr = float(parts[-1])
            if cr > 0:
                return s, int(cr) if cr.is_integer() else cr
        except ValueError:
            pass
    try:
        cr = float(s)
        if cr > 0:
            cr_val = int(cr) if cr.is_integer() else cr
            return str(cr_val), cr_val
    except ValueError:
        pass
    return s, 3


def parse_bool_yes(val):
    s = clean_str(val).lower()
    return s.startswith("y") or "yes" in s


def parse_prereqs(val):
    s = clean_str(val)
    if not s or s.lower() in {"no", "nil", "none", "na", "n/a", "-", "cot"}:
        return [], ""
    codes = re.findall(r"\b[A-Z]{2,3}\d{3,4}[A-Z]?\b", s.upper())
    unique_codes = list(dict.fromkeys(codes))
    return unique_codes, s


def read_sheet_rows(xlsx_path, sheet_matcher):
    with zipfile.ZipFile(xlsx_path) as z:
        wb = ET.fromstring(z.read("xl/workbook.xml"))
        rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        rid_map = {r.attrib["Id"]: r.attrib["Target"] for r in rels}
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            sst = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in sst.findall("m:si", NS):
                shared.append(
                    "".join(t.text or "" for t in si.iter(f"{{{NS['m']}}}t"))
                )
        for s in wb.findall(".//m:sheet", NS):
            sname = s.attrib["name"].strip()
            if not sheet_matcher(sname):
                continue
            rid = s.attrib[
                "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
            ]
            target = rid_map[rid].lstrip("/")
            if not target.startswith("xl/"):
                target = "xl/" + target
            root = ET.fromstring(z.read(target))
            rows = []
            for row in root.findall(".//m:sheetData/m:row", NS):
                cells = {}
                max_c = -1
                for c in row.findall("m:c", NS):
                    ci = col_to_idx(c.attrib.get("r", "A1"))
                    t = c.attrib.get("t")
                    v = c.find("m:v", NS)
                    if v is None:
                        is_el = c.find("m:is", NS)
                        val = (
                            "".join(
                                x.text or "" for x in is_el.iter(f"{{{NS['m']}}}t")
                            )
                            if is_el is not None
                            else ""
                        )
                    elif t == "s":
                        idx = int(v.text)
                        val = shared[idx] if idx < len(shared) else ""
                    else:
                        val = v.text or ""
                    val = clean_str(val)
                    if val:
                        cells[ci] = val
                        if ci > max_c:
                            max_c = ci
                if cells:
                    rows.append([cells.get(i, "") for i in range(max_c + 1)])
            return sname, rows
    return None, []


def find_header_col(headers, keywords):
    for i, h in enumerate(headers):
        hl = h.lower()
        if any(k in hl for k in keywords):
            return i
    return -1


def parse_courses_from_rows(rows, term, category, branch):
    header_idx = -1
    for i, r in enumerate(rows[:20]):
        joined = " ".join(r).lower()
        if "code" in joined and (
            "course name" in joined or "title" in joined or "name" in joined
        ):
            header_idx = i
            break
    if header_idx == -1:
        return []

    headers = rows[header_idx]
    code_col = find_header_col(headers, ["course code", "code"])
    title_col = find_header_col(headers, ["course name", "course title", "title", "name"])
    credits_col = find_header_col(headers, ["ltpc", "l-t-p-c", "credit"])
    oe_ug_col = find_header_col(headers, ["open as oe for ug", "oe for ug", "open as oe"])
    prereq_col = find_header_col(headers, ["prereq", "pre-req"])
    inst_col = find_header_col(headers, ["primary instructor", "instructor", "faculty"])
    slot_col = find_header_col(headers, ["slot"])
    room_col = find_header_col(headers, ["room", "venue"])
    grade_scheme_col = find_header_col(headers, ["grading scheme"])

    courses = []
    for r in rows[header_idx + 1 :]:
        def cell(idx):
            return clean_str(r[idx]) if 0 <= idx < len(r) else ""

        code = cell(code_col).upper().replace(" ", "")
        title = cell(title_col).rstrip(",").strip()
        if not code or not title:
            continue
        # Skip non-course footer/note rows
        if len(code) < 3 or len(code) > 15:
            continue
        if code.startswith(("NOTE", "REMARK", "TOTAL", "SL")):
            continue

        ltpc, credits = parse_credits(cell(credits_col))
        raw_oe = cell(oe_ug_col)
        is_oe = parse_bool_yes(raw_oe) if oe_ug_col >= 0 else (category == "OE")
        if category == "OE":
            is_oe = True
        prereqs, prereq_text = parse_prereqs(cell(prereq_col))
        slot = cell(slot_col) or "-"
        room = cell(room_col) or "-"
        instructor = cell(inst_col) or "-"
        scheme = cell(grade_scheme_col).lower()
        is_pf = ("complete" in scheme and "incomplete" in scheme) or ("y-n" in scheme)

        entry = {
            "code": code,
            "title": title,
            "ltpc": ltpc,
            "credits": credits,
            "term": term,
            "category": category,
            "branch": branch,
            "isOE": is_oe,
            "slot": slot,
            "room": room,
            "instructor": instructor,
            "prereqs": prereqs,
        }
        if prereq_text:
            entry["prereqText"] = prereq_text
        if is_pf:
            entry["isPassFail"] = True
        courses.append(entry)
    return courses


def find_file(folder, prefix):
    for fn in sorted(os.listdir(folder)):
        if fn.endswith(".xlsx") and fn.startswith(prefix):
            return os.path.join(folder, fn)
    return None


def main():
    catalog = []
    seen = set()

    def add_unique(items):
        for item in items:
            key = (item["term"], item["category"], item["branch"] or "", item["code"], item["title"])
            if key in seen:
                continue
            seen.add(key)
            catalog.append(item)

    for term, folder in TERM_SOURCES:
        if not os.path.isdir(folder):
            print(f"Skipping missing folder: {folder}")
            continue

        # 1. Common courses: SME, HSE, GCEOE
        common_file = find_file(folder, "01a_UG_CommonCourses")
        if common_file:
            for sheet_name, cat in COMMON_SHEETS:
                found_name, rows = read_sheet_rows(
                    common_file, lambda n, sn=sheet_name: n.strip().lower() == sn.lower()
                )
                if found_name:
                    items = parse_courses_from_rows(rows, term, cat, "ALL")
                    add_unique(items)
                    print(f"  [{term}] Common {found_name} -> {cat}: {len(items)}")

        # 2. Branch electives: PME (and OE when Open as OE for UG == Yes)
        for branch, prefix in BRANCH_FILES:
            bfile = find_file(folder, prefix)
            if not bfile:
                print(f"  [{term}] Missing file for {branch}")
                continue
            found_name, rows = read_sheet_rows(
                bfile, lambda n: "elective" in n.strip().lower()
            )
            if found_name:
                items = parse_courses_from_rows(rows, term, "PME", branch)
                add_unique(items)
                oe_count = sum(1 for x in items if x["isOE"])
                print(f"  [{term}] {branch} ({found_name}) -> PME: {len(items)} (OE-open: {oe_count})")

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(catalog, f, ensure_ascii=False, separators=(",", ":"))

    size_kb = os.path.getsize(OUT_PATH) / 1024
    print(f"\nWrote {len(catalog)} courses to {OUT_PATH} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
