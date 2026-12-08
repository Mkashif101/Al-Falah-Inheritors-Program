# Tarikh Academy: Learning Platform (prototype)

Islamic history, taught unfiltered. A clickable prototype of the Tarikh Academy student platform.

## Pages

| Page | URL | What it does |
| --- | --- | --- |
| Home | `/` | Next live lesson with countdown, progress, catch-up, courses |
| Live lessons | `/live` | Featured next class, Zoom details (copy), add-to-calendar, upcoming list, weekly timetable |
| Recordings | `/recordings` | Search + course / watched filters; each lesson has a player, chapters, resources, mark as watched |
| Resources | `/resources` | Maps, primary sources, slides, PDFs and audio, filterable by course and type |
| Revise | `/revise` | Flashcard decks per course with mastery tracking; "review missed" mode |
| Sign in | `/login` | Email sign-in / sign-up screen (mocked in the prototype) |

Tip: add `?demo=live` to any URL to preview a lesson in its "Live now" state (`?demo=off` to turn it off).

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Single-file demo

`npm run build:demo` bundles the whole app into `dist/tarikh-academy.html`, a single page that runs
without a server (pages are switched with `#/live`, `#/recordings`, …). Handy for sharing a preview.

## Editing content

All content lives in [`lib/data.ts`](lib/data.ts):

- **Live timetable**: `weeklyTimetable` (day, time, Zoom link, meeting ID, passcode)
- **Recordings**: `recordings` (set `videoUrl` to a YouTube, Vimeo, Google Drive or `.mp4` link and it plays automatically)
- **Resources**: `resources` (set `url` to the file link)
- **Flashcards**: `decks`

## Brand

Colours and type come from the Tarikh Academy Canva designs: ink navy `#0E2A35`, parchment `#F4EFE7`,
warm gold accent, Playfair Display headings, Inter body text, Reem Kufi / Amiri for Arabic.
Light and dark mode are both supported.

## Prototype limits / next phase

- Sign-in, watched status and flashcard progress are saved in the browser only.
  Next phase: real accounts + database (e.g. Supabase) and a teacher admin panel for uploading lessons.
- Zoom links, videos and files are placeholders until real ones are added.
- Class times are fixed to Sydney time (`ACADEMY_TZ` in `lib/data.ts`) and shown in each student's own time zone.

Built with Next.js 16, React 19, Tailwind CSS 4 and TypeScript.
