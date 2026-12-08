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
| Admin portal | `/admin` | Staff editing: Zoom link and class time, term and weekly topics, courses, recordings, resources, flashcards |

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

### Admin portal (`/admin`)

Prototype passcode: `tarikh-admin` (change it on the Overview tab). Tabs:

- **Overview**: checklist of missing items (Zoom link, videos, file links, blank cards), download/load a content backup file, reset to original
- **Live & Zoom**: Zoom link, meeting ID, passcode, class day/time (Sydney), term name, course, start date, weeks, weekly topics
- **Courses**: title, status (this term / coming soon / previous), description, covering list, register-interest link, poster (link or upload), colour
- **Recordings**: add a lesson after each class: video link, date, summary, chapters, linked resources and flashcard deck
- **Resources**: file links (Google Drive, Dropbox, OneDrive), type, course, description
- **Revision cards**: decks and cards, reorder, plus bulk add (`Question | Answer | detail`, one per line)

Edits are drafted, then published with **Save changes**.

> **Prototype limit:** saved edits live in the browser they were made in. Students on other devices
> still see the defaults in `lib/data.ts`. To publish for everyone, either paste the downloaded content
> file into `lib/data.ts` and redeploy, or connect a database: replace `loadSavedContent` / `saveContent`
> in [`lib/content.ts`](lib/content.ts) with API calls. No page needs to change.

### Defaults in code

The original content lives in [`lib/data.ts`](lib/data.ts) (`courses`, `currentTerm`, `weeklyTimetable`,
`recordings`, `resources`, `decks`).

## Brand

Burgundy `#6A1D2C` (main), beige cream `#E8E0D5` (background, from tarikhacademy.com), deep navy `#062330`
(calendar and timetable only), with the one-line Kufic logo. Playfair Display headings, Poppins body text,
Reem Kufi / Amiri for Arabic.
Light and dark mode are both supported.

## Prototype limits / next phase

- Sign-in, watched status and flashcard progress are saved in the browser only.
  Next phase: real accounts + a database (e.g. Supabase) so admin edits reach every student instantly,
  and proper staff logins in place of the shared admin passcode.
- Zoom links, videos and files are placeholders until real ones are added.
- Class times are fixed to Sydney time (`ACADEMY_TZ` in `lib/data.ts`) and shown in each student's own time zone.

Built with Next.js 16, React 19, Tailwind CSS 4 and TypeScript.
