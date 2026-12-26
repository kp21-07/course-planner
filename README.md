# Course Plan

A lightweight, local-first academic planner built with React, Vite, Tailwind CSS, and Recharts. Plan semesters, track degree category credits, compare what-if tracks, import electives from Excel, manage weighted marks, and build clash-free weekly timetables—all persisted in your browser's `localStorage`.

## Features

- **Overview Dashboard**: Live CGPA, credits completed, clickable per-category progress rings (with overflow credit badges and course breakdown modals), and an SGPA trend chart.
- **Course Plan**: Stacked semester tables with inline editing, drag-and-drop course reordering, collapsible active semesters, multiple tracks (clone, rename, honors mode, side-by-side comparison), add/remove semesters, printable transcript view, and a sticky CGPA summary sidebar.
- **Elective Pool & Excel Import**: Focus on any draft semester to filter, sort, drag-and-drop, or manually add courses. Upload an `.xlsx`/`.xls` course list (auto-detects an `Electives` tab or lets you choose one) with boolean prerequisite checks and slot clash detection.
- **Marks Sheet**: Weighted component breakdown per course with `Given` vs `Pred` status toggles, total weight `%` warning, a target-grade score calculator, and a read-only estimated grade hint that never overwrites your manually selected grade. Printable view included.
- **Weekly Timetable**: IIT Palakkad slot grid with lecture/lab clash detection, inline Slot & Room editor, compact preview inside Draft semesters, editable per-course colors from a theme-matched 8-color darker pastel palette, and a printable landscape view (always printed in the clean default `slate` palette).
- **Profile Menu**: Top-right menu containing Branch selection, Color Theme switcher (10 cohesive themes including `slate`, `paper`, `sage`, `indigo`, `sand`, `moss`, and light variants), Academic Settings (grade points, cutoffs, category targets), JSON backup Import/Export, and Reset.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Build for production
- `npm run preview` — Preview the production build locally
- `npm run test` — Run unit tests (`node --test`)
- `npm run lint` — Run Oxlint checks

## Notes

- All data stays in your browser (`localStorage`). Use **Profile → Export / Import JSON backup** to back up or move your plan.
- Excel (`.xlsx`/`.xls`) parsing loads SheetJS (`xlsx@0.18.5`) from jsDelivr CDN when you upload a spreadsheet, so an internet connection is needed the first time you use Excel import.

## License

MIT
