# Architecture

## Runtime overview

Dailydots is a client-side React application built with Vite. The browser loads
the application shell, React Router resolves a route, TanStack Query fetches
entries through a feature service, and the localStorage service persists entries
for the current browser profile.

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
localStorage implementation
```

## Entry points

- `src/main.tsx` creates the React root and browser router.
- `src/app/App.tsx` installs the TanStack Query provider, the journal filters
  provider, and the storage-change listener.
- `src/app/routes/routes.tsx` defines the application's route table.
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
- `src/features/journal/services/localStorageJournalService.ts` implements
  browser persistence and validation.

### Mood

The mood feature owns the supported mood values and mood UI.

- `src/features/mood/types.ts` defines the Great, Good, Okay, Low, and Rough
  values and runtime mood validation.
- `src/features/mood/components/` renders mood selection and mood labels.

### Shared application code

Shared code remains in `src/components`, `src/hooks`, `src/lib`, `src/styles`,
and `src/utils`. It is not used as a generic feature bucket for journal or mood
behavior.

## Data flow

### Reading entries

Route components use `useJournalEntries`. TanStack Query calls
`journalService.list()` and stores the result under the
`['journal', 'entries']` query key.

### Searching and filtering entries

My Journals filters the already loaded list in the browser. The filters live in
React context above the router, so they survive navigation but not a reload.
Search text can quote private journal content, so it is kept out of the URL and
browser storage.

### Saving entries

The editor validates mood and text, then calls `useSaveEntry`. The mutation calls
`journalService.save()` and invalidates the journal list on success. The editor
does not directly access localStorage.

### Deleting entries

The entry and journal list pages open a confirmation dialog. Confirmation calls
`useDeleteEntry`, then invalidates the journal list and routes back to the
journal list or refreshes the current list state.

### Cross-tab changes

The localStorage service subscribes to the browser `storage` event. `App`
invalidates the journal query when another tab changes the same storage key.

## Date behavior

Date handling is centralized in `src/utils/date.ts`. Entry dates use the
`YYYY-MM-DD` format and represent a local calendar day rather than an instant.

The editor prevents future dates and only offers past dates back to
`1900-01-01`. The page is pinned to the date on which it opened so that midnight
does not silently change the draft date.

## Error and loading behavior

The application explicitly handles journal loading, empty, save-failure, and
entry-not-found states. The localStorage service throws descriptive errors for
invalid JSON, unexpected stored shapes, duplicate dates, invalid moods, missing
text, invalid dates, and future dates.

The save form preserves the user's writing after a storage failure and exposes
an inline error state. It does not silently return success.

## Accessibility conventions

The layout uses semantic navigation and main regions, a skip-to-content link,
visible focus styles, route-change focus handling, associated form labels,
keyboard-operable controls, and status notices. Interactive UI uses real links
and buttons rather than clickable containers.
