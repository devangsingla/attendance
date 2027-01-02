"""Turn the TIET timetable workbook into one JSON timetable per batch.

Usage: python parse_timetable.py TIMETABLE.xlsx 1X21 1X22 1X23 1X24
"""
import json
import re
import sys
from collections import Counter

import openpyxl

SHEET = "FIRST YEAR A"
BATCH_ROW = 6                      # row that holds the batch names
SLOT_COL, TIME_COL = 2, 4          # "SR NO" and "HOURS" columns
DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
# The first-year sheet prints the Manufacturing Processes lab as UES012, which
# is Engineering Materials (a second-year course). The right code is UES102.
CORRECTIONS = {"UES012": "UES102"}
CODE = re.compile(r"^(U[A-Z]{2}\d{3})\s*([LTP])$")


def merged_lookup(ws):
    return {(r, c): m for m in ws.merged_cells.ranges
            for r in range(m.min_row, m.max_row + 1)
            for c in range(m.min_col, m.max_col + 1)}


def batch_columns(ws, merged, name):
    for cell in ws[BATCH_ROW]:
        if str(cell.value).strip() == name:
            m = merged.get((cell.row, cell.column))
            return range(cell.column, (m.max_col if m else cell.column) + 1)
    raise SystemExit(f"Batch {name} not found in row {BATCH_ROW} of {SHEET}")


def time_slots(ws):
    """Map each slot's first row to (day, start time). A slot is two rows."""
    slots, day = {}, -1
    for row in range(BATCH_ROW + 2, ws.max_row + 1):
        number = ws.cell(row, SLOT_COL).value
        if not isinstance(number, (int, float)):
            continue
        if number == 1:
            day += 1
        # The time is written once per weekday; reuse Monday's for the rest.
        time = ws.cell(row, TIME_COL).value
        slots[row] = (day, int(number), time)
    times = {n: t.strftime("%H:%M") for _, n, t in slots.values() if t}
    return {row: (DAYS[d], times[n]) for row, (d, n, _) in slots.items()}


def ruled_below(ws, merged, row, col):
    """True if a border line separates this row from the next one."""
    m = merged.get((row, col))
    if m and row < m.max_row:
        return False
    below = ws.cell(row, col).border
    above = ws.cell(row + 1, col).border
    return bool((below and below.bottom and below.bottom.style)
                or (above and above.top and above.top.style))


def box_end(ws, merged, row, col):
    end = row
    while end < row + 5 and not ruled_below(ws, merged, end, col):
        end += 1
    return end


def parse(ws, merged, slots, name):
    cols = batch_columns(ws, merged, name)
    classes = {}
    for row in range(BATCH_ROW + 2, ws.max_row + 1):
        for col in cols:
            m = merged.get((row, col))
            # A combined class is stored once, in the merge's top-left cell.
            top, left = (m.min_row, m.min_col) if m else (row, col)
            if top != row:
                continue
            match = CODE.match(str(ws.cell(top, left).value or "").strip())
            if not match:
                continue
            code, kind = match.groups()
            code = CORRECTIONS.get(code, code)
            start = row if row in slots else row - 1
            if start not in slots:
                continue
            day, time = slots[start]
            # Labs are two periods. Tutorials and lectures are read from the box.
            periods = 1
            if kind == "P":
                periods = 2
            elif kind == "T":
                periods = max(1, (box_end(ws, merged, row, col) - start + 1) // 2)
            room = str(ws.cell(row + 1, left).value or "").strip()
            classes[(day, time, code, kind)] = {
                "day": day, "time": time, "code": code, "type": kind,
                "periods": periods, "room": room,
            }
    return sorted(classes.values(),
                  key=lambda c: (DAYS.index(c["day"]), c["time"]))


def main(path, batches):
    ws = openpyxl.load_workbook(path, data_only=True)[SHEET]
    merged = merged_lookup(ws)
    slots = time_slots(ws)
    result = {name: parse(ws, merged, slots, name) for name in batches}
    with open("timetables.json", "w") as f:
        json.dump(result, f, indent=2)

    counts = {n: Counter((c["code"], c["type"]) for c in v)
              for n, v in result.items()}
    everything = sorted(set().union(*counts.values()))
    print("course".ljust(10), *batches)
    for key in everything:
        row = [counts[n][key] for n in batches]
        flag = "" if len(set(row)) == 1 else "  <-- check"
        print(f"{key[0]} {key[1]}", *[str(x).rjust(4) for x in row], flag)
    for n, v in result.items():
        print(n, len(v), "classes,", sum(c["periods"] for c in v), "periods")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2:])
