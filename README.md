# Attendance Register, 1X21 to 1X24

An attendance tracker for Thapar first-year groups 1X21 to 1X24, Even Sem 2026-27.

**Live app:** https://devangsingla.github.io/attendance/

## Why I built it
To see how many classes I can miss in each subject.

## Attendance rule
Thapar requires at least 75% attendance in each course, counting lectures, tutorials and practicals together. Falling short means an X grade. See clause 1.3 (iii) of the [Academic Regulations (June 2022)](https://www.thapar.edu/images/pdf/academic_regulations_june2022.pdf).

## How to use it
1. Open the app and choose your batch.
2. Mark each class Present, Absent or Cancelled.
3. Check each subject's percentage and how many classes you can still miss.

## Features
- Timetables for four batches, loaded automatically
- Holidays, mid-semester break and Saturday timetable swaps from the academic calendar
- Warning for classes you haven't marked
- Bunk planner: see your percentage if you skip a day
- One-off and makeup classes
- Timetable changes from a chosen date, keeping earlier history
- Present and Absent open only after a class starts
- Backup and restore

## How the timetable parser works
The college timetable is a large Excel sheet laid out for people to read. `parse_timetable.py` turns it into `timetables.json`:

- A combined lecture is one merged cell, so it is copied to every batch it covers.
- Practicals count as two periods. Tutorial length is read from the cell borders.
- The sheet lists the Manufacturing Processes practical as UES012; the parser corrects it to UES102.
- It prints a comparison of class counts across batches to catch mistakes.

To run it:

    pip install openpyxl
    python parse_timetable.py timetable.xlsx 1X21 1X22 1X23 1X24

## Files
| File | What it does |
| --- | --- |
| `index.html` | Page layout |
| `style.css` | Design |
| `app.js` | Attendance logic and calendar |
| `timetables.json` | Weekly classes for each batch |
| `parse_timetable.py` | Builds the JSON from the Excel sheet |

## Limitations
- Covers only 1X21 to 1X24.
- Attendance is saved in your browser only, so keep a backup.
- Unofficial. Check your attendance against the college record.

## Built with
HTML, CSS, JavaScript, Python and GitHub Pages

## Screenshots

### Attendance Dashboard

<img width="649" height="784" alt="batch-picker" src="https://github.com/user-attachments/assets/36eb22c1-5de7-4f96-aa5b-c437137b9b90" />
