# Semester Space

A personal Semester 2 college dashboard built with React + Vite.

## Included
- Light and dark themes
- Subject colour coding for all seven registered courses
- Dashboard and central to-do list (optional date and subject)
- Weekly timetable layout based on the VTOP screenshots shared in the planning conversation
- Subject pages and academic progress placeholders
- File vault with upload/download and subject/module labels
- Typed notes and iPad note upload support
- Planner/events, quizzes/exams, marks, focus timer, clubs and expense tracker
- JSON data export

## Run locally

1. Install Node.js (LTS).
2. Open this folder in a terminal.
3. Run:

```bash
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually http://localhost:5173).

## Publish with GitHub

1. Create a new GitHub repository named `semester-space`.
2. Upload the contents of this folder (not the parent folder).
3. To publish as a website, connect the repository to Vercel or Netlify and use:
   - Build command: `npm run build`
   - Output directory: `dist`

## Important storage note

This starter currently saves app records in the browser's `localStorage` and uploaded file contents in browser storage via data URLs. That means data is tied to that browser/device and can be lost if browser data is cleared. It is **not yet cloud-synced** across laptop, phone and iPad. Before using it as the only copy of important PDFs, connect a backend such as Supabase (authentication + database + Storage) and add regular backups. The Settings page includes a JSON export for the current app records.

## Timetable note

The timetable is a starter transcription from the VTOP timetable screenshot. Lunch is intentionally omitted and its time area is left blank. Verify all slot times, room numbers and lab details against the live VTOP timetable before relying on the schedule. The timetable screen is a visual starting point; editing timetable entries is a next development step.

## Next recommended development steps
- Add Supabase login, database tables and Storage buckets for cross-device sync.
- Add editable timetable entries and exact class slot durations.
- Add module-wise syllabus upload and topic completion tracking.
- Add browser notification permissions and service-worker support for reminders.
