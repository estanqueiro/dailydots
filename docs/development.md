# Development

## Install and run

```bash
npm install
npm run dev
```

The development server is managed by Vite. Stop it with `Ctrl+C`.

## Validation

Run the smallest relevant checks while developing:

```bash
npm test
npm run lint
npm run typecheck
npm run format:check
```

Before a final change, run the complete build:

```bash
npm run build
```

The test suite uses Vitest and React Testing Library with jsdom.

## Test organization

- `src/features/journal/tests/journalService.test.ts` covers localStorage
  persistence and validation.
- `src/features/journal/tests/journalFlows.test.tsx` covers user-visible routing,
  editor, validation, unsaved changes, saving, deletion, and accessibility
  behavior.
- `src/testSetup.ts` configures the test environment and clears localStorage
  between tests.

Add behavior tests for meaningful user outcomes, such as preserving a draft
after a failed save or preventing an entry for a future date. Prefer role,
label, and visible-text queries over implementation-specific DOM selectors.

## Formatting and code style

Prettier is configured with no semicolons and single quotes. Format changed files
with:

```bash
npm run format
```

Use the repository's feature-based structure. Journal behavior belongs in
`src/features/journal`; mood behavior belongs in `src/features/mood`; genuinely
shared layout and UI code belongs in `src/components`.

TypeScript source uses strict typing. Avoid `any`, unsafe assertions, and
non-null assertions. Use explicit types for public function parameters and
component props.

## UI work

Use React functional components and hooks, semantic HTML, Tailwind utilities,
and existing shared UI patterns.

When changing the interface:

- Preserve the calm, writing-first visual hierarchy.
- Use labels and visible text for mood and status.
- Keep keyboard navigation and focus behavior intact.
- Test responsive layouts at the `sm`, `md`, and `lg` breakpoints.
- Respect `prefers-reduced-motion`.
- Do not rely on color alone to communicate state.

## Data changes

Do not have route components or UI components read or write localStorage
directly. Route storage work through `JournalService`, TanStack Query mutations,
and the feature service implementation.

When changing the journal data shape, update:

- `src/features/journal/types.ts`
- `src/features/journal/services/localStorageJournalService.ts`
- Existing journal tests
- [Data and storage](data-storage.md)

Do not expose or log journal text, timestamps, browser storage values, or
authentication data when adding diagnostics.
