# Dailydots

Dailydots is a calm, private daily journal with mood tracking. It provides
one editable entry per calendar day and helps users review recent activity and
writing streaks.

Built with Vite, React, TypeScript, Tailwind CSS, React Router, TanStack Query,
and Supabase.

## Features

- Create and edit one journal entry for today or a past date.
- Record a mood: 😊 Happy, 😔 Sad, 😌 Calm, 😤 Frustrated, 😴 Tired,
  🤩 Excited, 😰 Anxious, or 😐 Neutral.
- Review entries from the journal list or a dedicated entry page.
- Search entry text and filter by mood in My Journals. The choices are kept
  until the tab is reloaded and are never added to the URL or browser storage.
- Delete entries with a confirmation dialog.
- View total entries, current streak, monthly activity, and the last seven
  days.
- Use quick date selection while writing.
- Keep unsaved drafts in place and confirm before discarding changes.
- Get asked which version to keep when a day was changed in another tab, instead
  of having it overwritten.
- Import entries written before the journal moved online.
- Write as a guest, or create an email account to use the journal on any device.
- Reset a password, sign out, or delete the account and all its entries.
- Navigate on desktop or mobile with responsive layouts and keyboard-friendly
  controls.

## Privacy and storage

Entries are saved in a Supabase database. Row Level Security limits every read
and write to the user who owns the entry.

On first visit the app creates an anonymous Supabase user, a guest, and keeps its
session in this browser. For a guest:

- Clearing site data, or losing the browser profile, permanently removes access
  to the entries.
- Entries do not follow you to another device or browser.

Creating an account keeps the same entries and makes them available wherever you
sign in. In either case, anyone who can use a signed-in browser profile can read
them.

Entries are not end-to-end encrypted: administrators of the Supabase project can
read them. An internet connection is required to read and save.

## Requirements

- Node.js 22.22 or newer
- npm
- A Supabase project

## Supabase setup

1. Apply the migrations in `supabase/migrations` to the project, for example with
   `supabase link` followed by `supabase db push`.
2. In the dashboard, enable **Allow anonymous sign-ins** under
   **Authentication**. Enable CAPTCHA protection before a public deployment.
3. Under **Authentication**, keep email sign-up and **Confirm email** enabled,
   and require passwords of at least 8 characters. Enable leaked password
   protection if your plan offers it.
4. Under **Authentication > URL Configuration**, set the Site URL and add
   `<your origin>/auth/callback**` to the redirect URLs for each origin,
   including `http://localhost:5173`.
5. Configure custom SMTP. The built-in email service is heavily rate limited and
   only suitable for trying things out.
6. Deploy the account deletion function:
   `supabase functions deploy delete-account`.
7. Copy `.env.example` to `.env.local` and set the project URL and publishable
   key.

When hosting the build, serve `index.html` for unknown paths so that links such
as `/auth/callback` open the app.

Never put a secret or `service_role` key in a `VITE_` variable: it would be
shipped to every visitor.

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
| `/profile`             | Profile details, sign out, and account deletion     |
| `/sign-in`             | Sign in                                             |
| `/sign-up`             | Create an account                                   |
| `/forgot-password`     | Request a password reset link                       |
| `/auth/callback`       | Destination of confirmation and reset links         |
| `/set-password`        | Choose or change a password                         |

Select the profile icon beside **Daily Journal** in the sidebar header to open
your profile. Account holders can update their name, change their password, sign
out, or delete their account there. Guests can create an account or sign in.
Selecting **Daily Journal** returns to Home. The previous `/account` address
redirects to `/profile`.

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
    auth/
      components/           Auth provider, route guards, and forms
      services/             Supabase Auth calls
      tests/                Session and route protection tests
    journal/
      components/           Entry and journal UI
      hooks/                Journal queries and mutations
      services/             Journal storage contract and implementations
      tests/                Service and user-flow tests
    mood/
      components/           Mood controls and labels
      types.ts              Mood values and validation
  hooks/                    Shared application hooks
  lib/query/                TanStack Query client setup
  lib/supabase/             Supabase client and database types
  styles/                   Tailwind theme and global styles
  utils/                    Date helpers
supabase/functions/         Edge Function for account deletion
supabase/migrations/        Database schema and Row Level Security
```

## Documentation

- [Architecture](docs/architecture.md)
- [Data and storage](docs/data-storage.md)
- [Development](docs/development.md)
