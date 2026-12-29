# Data and storage

## Storage implementation

Dailydots currently stores entries in `window.localStorage` using the key
`dailydots.journal.v1`.

The storage contract is `JournalService` in
`src/features/journal/services/types.ts`. Components and TanStack Query hooks
depend on that contract rather than on localStorage directly. The active
implementation is selected in
`src/features/journal/services/journalService.ts`.

## Stored shape

The key contains a JSON array of journal entries:

```json
[
  {
    "date": "2026-12-29",
    "mood": "good",
    "text": "A quiet day",
    "createdAt": "2026-12-29T20:10:22.715Z",
    "updatedAt": "2026-12-29T20:10:22.715Z"
  }
]
```

The TypeScript entry model is in
`src/features/journal/types.ts`.

### Field rules

- `date`: valid `YYYY-MM-DD` calendar date and unique within the array.
- `mood`: `great`, `good`, `okay`, `low`, or `rough`.
- `text`: non-empty after trimming.
- `createdAt`: ISO timestamp for initial creation.
- `updatedAt`: ISO timestamp for the latest save.

The date is the entry identity. Saving an existing date updates the entry and
preserves `createdAt`.

## Read and write behavior

The service:

- Returns entries newest first.
- Creates an empty entry map when the key is absent.
- Throws if JSON is damaged or the array has an unexpected shape.
- Throws if duplicate dates are present.
- Refuses to overwrite unreadable data.
- Rejects invalid moods, empty text, invalid dates, and future dates.
- Allows existing entries dated before the earliest supported date to remain
  editable.

Storage write failures are propagated to the save mutation. The form keeps the
entered text and mood so the user can retry.

## Privacy and retention

Entries are not encrypted. Anyone who can use the same browser profile and access
the origin can read the stored JSON.

The application does not:

- Sync entries across devices.
- Export or back up entries.
- Encrypt entries.
- Add authentication or user ownership.
- Delete entries automatically.

Clearing site data for the origin removes journal entries. There is no
application migration or recovery mechanism for lost browser data.

## Cross-tab updates

The service listens for browser `storage` events. A change in another tab
invalidates the TanStack Query journal list and refreshes the visible data.

The browser's storage event is not a backend subscription and does not provide
cross-device synchronization.

## Replacing localStorage

To introduce a remote backend:

1. Implement `JournalService` against the selected backend.
2. Export that implementation from
   `src/features/journal/services/journalService.ts`.
3. Add authentication and ensure every query is scoped to the authenticated user.
4. Use database Row Level Security as the authorization source.
5. Enforce one entry per user and date with a unique constraint.
6. Include the authenticated user in relevant TanStack Query keys.
7. Review retry and network behavior in
   `src/lib/query/queryClient.ts`; the current settings are suitable for local
   data and not for an unreliable remote service.
8. Add an explicit migration or import flow for existing browser entries.
