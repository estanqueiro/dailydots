# Data and storage

## Storage implementation

Dailydots stores entries in the Supabase table `public.journal_entries`.

The storage contract is `JournalService` in
`src/features/journal/services/types.ts`. Components and TanStack Query hooks
depend on that contract rather than on Supabase directly. The active
implementation is selected in
`src/features/journal/services/journalService.ts`.

## Stored shape

| Column       | Type          | Rules                                             |
| ------------ | ------------- | ------------------------------------------------- |
| `id`         | `uuid`        | Primary key                                       |
| `user_id`    | `uuid`        | Defaults to `auth.uid()`; references `auth.users` |
| `entry_date` | `date`        | `1900-01-01` or later, not in the future          |
| `mood`       | `text`        | One of the values under [Moods](#moods)           |
| `content`    | `text`        | Must contain a non-whitespace character           |
| `created_at` | `timestamptz` | Initial creation                                  |
| `updated_at` | `timestamptz` | Set by a trigger on every update                  |

`(user_id, entry_date)` is unique, so each user has at most one entry per day.
The database compares new dates with the UTC date and allows one day of slack,
because a writer's local date can be ahead of UTC.

The TypeScript entry model is in `src/features/journal/types.ts`, and the table
types are in `src/lib/supabase/database.types.ts`. Update the latter by hand, or
regenerate it, when the schema changes.

## Moods

The database stores the emoji and label together. Application code uses a short
key instead, and the Supabase services convert between the two with
`toStoredMood` and `fromStoredMood` from `src/features/mood/types.ts`. Changing a
mood's emoji or label therefore needs a migration.

| Stored in `mood` | App key      | Original mood |
| ---------------- | ------------ | ------------- |
| `😊 Happy`       | `happy`      | `good`        |
| `😔 Sad`         | `sad`        | `low`         |
| `😌 Calm`        | `calm`       |               |
| `😤 Frustrated`  | `frustrated` | `rough`       |
| `😴 Tired`       | `tired`      |               |
| `🤩 Excited`     | `excited`    | `great`       |
| `😰 Anxious`     | `anxious`    |               |
| `😐 Neutral`     | `neutral`    | `okay`        |

The `expand_journal_moods` and `store_mood_emojis` migrations converted existing
rows without changing their `updated_at`. Browser entries from earlier versions
use the original moods and are converted to app keys when they are read.

## Access control

Row Level Security is enabled. The `authenticated` role can select, insert,
update, and delete only rows where `user_id = auth.uid()`; the `anon` role has no
access. Anonymous users use the `authenticated` role.

The service also filters reads, updates, and deletes by the signed-in user's id,
and sets it on new rows. This is a second check, not a replacement for the
policies.

## Sessions and accounts

`src/features/auth/services/authService.ts` reuses the session stored by
supabase-js, or signs in anonymously as a guest when there is none. A session
that fails to load is reported as an error and never replaced, because a new user
could not see the existing entries. A browser that has held an account is not
given a new guest on its own, for the same reason; `dailydots.auth.hasAccount`
records this.

Accounts use email and password.
The profile name is optional and stored in the account's Supabase user metadata.
Email, registration time, and last sign-in time are read-only on the profile.

- **Guest creates an account.** An email is added to the anonymous user and
  confirmed, then a password is set. The user id, and so the entries, stay the
  same.
- **Signed-out visitor creates an account.** A normal sign-up with confirmation.
- **Guest signs in to an existing account.** The app offers to copy the guest
  entries. It signs in with a separate client that stores nothing, copies, and
  only then switches the session. Days the account already has are kept. If
  anything fails to copy, the guest session stays.
- **Password reset.** The emailed link opens `/auth/callback`, then
  `/set-password`. Opening it in a guest's browser replaces the guest session.
- **Sign out** ends the session in this browser only.
- **Account deletion** calls the `delete-account` Edge Function, which takes the
  user from the access token, checks the password again, and deletes the user.
  Entries are removed by the `on delete cascade` foreign key.

Anonymous users left behind after signing in to another account, and their
entries, remain in the database. They are not cleaned up automatically.

## Read and write behavior

The service:

- Returns entries newest first, reading in pages.
- Rejects invalid moods, empty text, invalid dates, and future dates.
- Updates an entry only if its `updated_at` still matches the version the writer
  started from, and otherwise reports a conflict. A save whose mood and text
  already match the stored entry succeeds, so a retry after a lost response is
  safe.
- Deletes by date, without a version check, after confirmation.

Requests time out after 15 seconds. Reads are retried twice when the server
cannot be reached; saves and deletes are not retried automatically. A failed save
keeps the entered text and mood on screen. There is no offline queue: unsaved
writing is lost if the tab is closed.

Changes made in other tabs or on other devices appear when the window regains
focus or the data is next fetched.

## Importing browser entries

Earlier versions stored entries in `window.localStorage` under
`dailydots.journal.v1`. If that data exists, Home offers to import it.

- Days that already have an online entry are left unchanged.
- Original timestamps are preserved.
- The local copy is never changed or removed.
- The answer is remembered per user under `dailydots.journal.import.<user id>`.
  It is not recorded while any entry has failed to import.
- Once one user has imported them, they are not offered to anyone else in that
  browser.

The localStorage implementation of `JournalService` remains as the import source
and as the test double.

## Privacy and retention

Entries are not end-to-end encrypted. Project administrators can read them, and
anyone using the same browser profile can use the stored session.

The application does not export or back up entries, or delete them
automatically. Clearing site data removes access to a guest's entries; there is
no way to recover them. Account holders can sign in again or reset their
password. A local copy left by an earlier version stays until site data is
cleared, including after account deletion.
