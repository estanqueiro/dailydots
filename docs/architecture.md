# Architecture

## Runtime overview

Dailydots is a client-side React application built with Vite. The browser loads
the application shell, an auth provider establishes the session, React Router
resolves and guards a route, and TanStack Query fetches entries through a feature
service backed by Supabase.

```text
Route component
    |
    v
TanStack Query hook
    |
    v
JournalService
    |
    v
Supabase implementation
    |
    v
journal_entries table (Row Level Security)
```

## Entry points

- `src/main.tsx` creates the React root and browser router.
- `src/app/App.tsx` installs the TanStack Query provider, the auth provider, and
  the external-change listener.
- `src/app/routes/routes.tsx` defines the application's route table and guards.
- `src/components/layout/AppLayout.tsx` provides navigation, page focus handling,
  page titles, and the skip-to-content link.

## Feature organization

### Journal

The journal feature owns entry types, queries, mutations, storage, components,
and tests.

- `src/features/journal/types.ts` defines entries and drafts.
- `src/features/journal/hooks/useJournalEntries.ts` exposes list, save, delete,
  and external-change operations.
- `src/features/journal/filterEntries.ts` matches entries against the search
  text and mood filter.
- `src/features/journal/hooks/useJournalFilters.ts` and
  `src/features/journal/components/JournalFiltersProvider.tsx` hold those filters
  in memory.
- `src/features/journal/services/types.ts` defines the storage contract.
- `src/features/journal/services/journalService.ts` selects the active service
  implementation.
- `src/features/journal/services/supabaseJournalService.ts` reads and writes
  Supabase and detects conflicting saves.
- `src/features/journal/services/localStorageJournalService.ts` reads entries
  from earlier versions and serves as the test double.
- `src/features/journal/services/importLocalEntries.ts` copies those entries to
  Supabase.

### Auth

`src/features/auth` owns guest and account sessions.

- `services/authService.ts` makes every Supabase Auth call.
- `components/AuthProvider.tsx` turns the session into one of the states
  `loading`, `error`, `signedOut`, `guest`, `account`, or `interrupted`.
- `hooks/useUserId.ts` exposes the user id for query keys and ownership.
- `components/AuthScreens.tsx` renders no route until the session is known, so a
  guard never redirects while it is still loading.
- `components/RouteGuards.tsx` holds the guards. They only decide what to show;
  Row Level Security protects the data.

| Path                                           | Guard              | Without access                          |
| ---------------------------------------------- | ------------------ | --------------------------------------- |
| `/`, `/journals`, `/new`, `/account` and other | `RequireSession`   | `/sign-in`, then back to the page       |
| `/sign-in`, `/sign-up`, `/forgot-password`     | `GuestOrSignedOut` | Account holders go to the journal       |
| `/set-password`                                | `RequireAccount`   | `/sign-in`, or `/sign-up` for a guest   |
| `/auth/callback`                               | None               | Handles email links, including failures |

A session that ends, or changes to another user in another tab, is
`interrupted`: the page and its drafts stay on screen, but nothing is read or
saved until the page is reloaded.

Journal filters are mounted per user inside `RequireSession`, and cached journal
queries belonging to anyone else are removed when the user changes.

### Mood

The mood feature owns the supported mood values and mood UI.

- `src/features/mood/types.ts` defines the Happy, Sad, Calm, Frustrated, Tired,
  Excited, Anxious, and Neutral values with their emoji, runtime mood
  validation, the `😊 Happy` form stored in the database, and the conversion of
  the original five moods.
- `src/features/mood/components/` renders mood selection, mood labels, and the
  mood calendar. Emoji are hidden from screen readers, which get the label.

### Shared application code

Shared code remains in `src/components`, `src/hooks`, `src/lib`, `src/styles`,
and `src/utils`. It is not used as a generic feature bucket for journal or mood
behavior.

## Data flow

### Reading entries

Route components use `useJournalEntries`. TanStack Query calls
`journalService.list(userId)` and stores the result under the
`['journal', 'entries', userId]` query key.

### Searching and filtering entries

My Journals filters the already loaded list in the browser. The filters live in
React context above the router, so they survive navigation but not a reload.
Search text can quote private journal content, so it is kept out of the URL and
browser storage.

### Saving entries

The editor validates mood and text, then calls `useSaveEntry` with the
`updatedAt` of the version the writing started from. The mutation calls
`journalService.save()`, puts the result in the cache, and refetches the list.
If the entry has since changed or been deleted, the form shows both versions and
waits for the writer to choose. The editor does not access Supabase directly.

### Deleting entries

The entry and journal list pages open a confirmation dialog. Confirmation calls
`useDeleteEntry`, which removes the entry from the cache, refetches the list, and
routes back to the journal list or refreshes the current list state.

### Changes from elsewhere

TanStack Query refetches the list when the window regains focus or the connection
returns. There is no realtime subscription.

## Date behavior

Date handling is centralized in `src/utils/date.ts`. Entry dates use the
`YYYY-MM-DD` format and represent a local calendar day rather than an instant.

The editor prevents future dates and only offers past dates back to
`1900-01-01`. The page is pinned to the date on which it opened so that midnight
does not silently change the draft date.

## Error and loading behavior

The application explicitly handles session, journal loading, empty,
save-failure, save-conflict, and entry-not-found states. Service errors carry
only error codes, because database messages can quote journal text.

The save form preserves the user's writing after a failed save and exposes an
inline error state. It does not silently return success.

## Accessibility conventions

The layout uses semantic navigation and main regions, a skip-to-content link,
visible focus styles, route-change focus handling, associated form labels,
keyboard-operable controls, and status notices. Interactive UI uses real links
and buttons rather than clickable containers.
