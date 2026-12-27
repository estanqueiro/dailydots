# Daily Journal

A calm, private journal with mood tracking: one entry per calendar day.

Built with Vite, React, TypeScript, Tailwind CSS, React Router and TanStack Query.

## Commands

| Command             | Purpose                        |
| ------------------- | ------------------------------ |
| `npm install`       | Install dependencies           |
| `npm run dev`       | Start the development server   |
| `npm run build`     | Type-check and build to `dist` |
| `npm test`          | Run the tests                  |
| `npm run lint`      | Run ESLint                     |
| `npm run typecheck` | Run TypeScript                 |
| `npm run format`    | Format with Prettier           |

Requires Node.js 22.22 or newer.

## Pages

| Path              | Page                                             |
| ----------------- | ------------------------------------------------ |
| `/`               | Home: today's quick add and a summary            |
| `/journals`       | My Journals: open, edit and delete entries       |
| `/journals/:date` | A single entry                                   |
| `/new?date=`      | Add New Journal: creates, or updates, that day's |

## Rules

- A day is a calendar day in the browser's local time zone.
- New entries can be dated today or earlier, back to 1900.
- An entry needs a mood (Great, Good, Okay, Low, Rough) and some text.

## Data

Entries are kept in `localStorage` under `dailydots.journal.v1`. They are not
encrypted, synced or backed up: anyone using the same browser profile can read
them, and clearing site data deletes them.

The UI reaches storage only through `JournalService`
(`src/features/journal/services/types.ts`).

### Moving to Supabase

1. Implement `JournalService` with Supabase, using a unique constraint on
   `(user_id, entry_date)`, upsert in `save`, and Row Level Security.
2. Export that implementation from `services/journalService.ts`.
3. Add authentication, and include the user ID in the query key in
   `hooks/useJournalEntries.ts`.
4. Review `src/lib/query/queryClient.ts`: retries are off and requests run
   offline, which suits local data only.

Existing browser entries are not migrated automatically.
