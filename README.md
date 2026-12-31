# Dailydots

Dailydots is a calm, local-first daily journal with mood tracking. It provides
one editable entry per calendar day and helps users review recent activity and
writing streaks.

Built with Vite, React, TypeScript, Tailwind CSS, React Router, and TanStack
Query.

## Features

- Create and edit one journal entry for today or a past date.
- Record a mood: Great, Good, Okay, Low, or Rough.
- Review entries from the journal list or a dedicated entry page.
- Search entry text and filter by mood in My Journals. The choices are kept
  until the tab is reloaded and are never added to the URL or browser storage.
- Delete entries with a confirmation dialog.
- View total entries, current streak, monthly activity, and the last seven
  days.
- Use quick date selection while writing.
- Keep unsaved drafts in place and confirm before discarding changes.
- Navigate on desktop or mobile with responsive layouts and keyboard-friendly
  controls.

## Privacy and storage

Entries are stored only in the current browser profile under the
`dailydots.journal.v1` localStorage key. They are:

- Not encrypted.
- Not synced between devices or browser profiles.
- Not backed up by the application.
- Deleted when site data is cleared for this origin.

Do not use Dailydots for records that require encrypted or externally backed-up
storage.

## Requirements

- Node.js 22.22 or newer
- npm

## Getting started

In VS Code, open the project folder and run these commands in the integrated
terminal:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, typically `http://localhost:5173`.

Use Vite's development server to run the app. The VS Code Live Server
extension's **Go Live** command serves static files and does not compile this
project's React and TypeScript source.

To create a production build:

```bash
npm run build
npm run preview
```

The build runs TypeScript project compilation before generating the Vite output
in `dist/`.

## Commands

| Command                | Purpose                                    |
| ---------------------- | ------------------------------------------ |
| `npm install`          | Install dependencies                       |
| `npm run dev`          | Start the Vite development server          |
| `npm run build`        | Type-check and build the production bundle |
| `npm run preview`      | Preview the production build locally       |
| `npm test`             | Run the Vitest suite once                  |
| `npm run lint`         | Run ESLint                                 |
| `npm run typecheck`    | Run TypeScript project checking            |
| `npm run format`       | Format the repository with Prettier        |
| `npm run format:check` | Check repository formatting                |

## Application routes

| Path                   | Page                                                |
| ---------------------- | --------------------------------------------------- |
| `/`                    | Home, with quick entry creation and journal summary |
| `/journals`            | Journal list and entry deletion                     |
| `/journals/:date`      | A single entry                                      |
| `/new`                 | Create today's entry                                |
| `/new?date=YYYY-MM-DD` | Create or edit the entry for a selected date        |

## Journal rules

- Dates use the browser's local calendar day.
- New entries may use today or dates after `1900-01-01`, not future dates.
- Existing entries remain editable when a browser moves to a different time
  zone.
- An entry requires a valid mood and non-empty journal text.
- A date has at most one entry.
- Saving the same date updates that entry and preserves its original
  `createdAt` timestamp.

## Repository structure

```text
src/
  app/
    routes/                 Route components and route table
  components/
    layout/                 Application shell and navigation
    ui/                     Shared accessible UI primitives
  features/
    journal/
      components/           Entry and journal UI
      hooks/                Journal queries and mutations
      services/             Journal storage contract and implementation
      tests/                Service and user-flow tests
    mood/
      components/           Mood controls and labels
      types.ts              Mood values and validation
  hooks/                    Shared application hooks
  lib/query/                TanStack Query client setup
  styles/                   Tailwind theme and global styles
  utils/                    Date helpers
```

## Documentation

- [Architecture](docs/architecture.md)
- [Data and storage](docs/data-storage.md)
- [Development](docs/development.md)

## Supabase migration

The application currently has no authentication or Supabase integration. The
journal UI depends on the `JournalService` contract, so a remote implementation
can be introduced later without moving storage details into components.

A future migration must include authentication, user-scoped queries, Row Level
Security, and a unique one-entry-per-day constraint. Existing browser entries
will not migrate automatically.
