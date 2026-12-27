# Copilot Instructions

## Project Overview

This is a Vite + React + TypeScript web application for a daily journal with mood tracking.

The application should provide a calm, private, accessible, and reliable experience for users to:

- Create, edit, view, and delete journal entries.
- Record and update their mood.
- Review mood history and journal activity over time.
- Authenticate securely through Supabase.
- Use the application comfortably on desktop and mobile devices.

Prioritize user privacy, data integrity, accessibility, maintainability, and a calm wellness-oriented visual experience.

## Technology Stack

Use the existing project stack and dependencies unless a change is explicitly requested:

- Vite
- React
- TypeScript
- Supabase for authentication, database access, and related backend services
- Tailwind CSS for styling
- TanStack Query for server-state management
- Zustand for small, client-only state
- Vitest for unit and integration tests
- React Testing Library for component and user-behavior tests

Do not introduce another framework, state-management library, styling system, or data-fetching library without a clear requirement.

## Project Structure

Use a feature-based structure. Organize application code by domain or feature rather than only by technical type.

Use feature areas such as:

- `journal` — journal entries, editor components, entry queries, mutations, and related types.
- `mood` — mood selection, mood history, visualizations, queries, mutations, and related types.
- `auth` — authentication flows, session handling, protected routes, and auth-related types.

A feature may contain its own:

```text
components/
hooks/
services/
types.ts
tests/
```

Prefer a structure similar to:

```text
src/
  app/
    App.tsx
    providers/
    routes/
  features/
    auth/
      components/
      hooks/
      services/
      types.ts
    journal/
      components/
      hooks/
      services/
      types.ts
    mood/
      components/
      hooks/
      services/
      types.ts
  components/
    ui/
    layout/
  hooks/
  lib/
    supabase/
    query/
  stores/
  styles/
  types/
  utils/
```

Keep genuinely shared components, hooks, utilities, and types in shared directories. Do not move feature-specific code into shared folders merely to reduce nesting. Avoid creating generic shared abstractions prematurely.

## TypeScript Guidelines

- Use TypeScript for all new application source files.
- Prefer explicit types for public function parameters, return values, component props, Supabase data models, and shared state.
- Avoid `any`, unsafe casts, and type assertions unless there is no safer alternative.
- Define reusable domain types for journal entries, moods, profiles, and API results.
- Keep types close to the feature that owns them unless they are shared across multiple features.
- Use discriminated unions for states with distinct variants.
- Handle `null` and `undefined` explicitly.
- Do not silence TypeScript errors without understanding and fixing the underlying issue.

## Naming Conventions

- Use `camelCase` for variables, functions, and general-purpose files.
- Use `PascalCase` for React components and hooks.
- Use clear and descriptive names that communicate purpose.
- Use `PascalCase` for component filenames, such as `JournalEntryForm.tsx`.
- Use `camelCase` for hook filenames, such as `useJournalContext.ts`.
- Prefer names that reflect the domain and behavior instead of implementation details.

## Styling Guidelines

Use Tailwind CSS as the primary styling system.

- Prefer Tailwind utility classes over new standalone CSS.
- Reuse existing design tokens, utility classes, and component patterns.
- Avoid arbitrary values when an existing token or standard spacing value is appropriate.
- Keep class lists readable and logically grouped.
- Extract repeated visual patterns into reusable components.
- Use responsive, mobile-first layouts.
- Ensure interactive elements have clear hover, focus, active, disabled, and error states.
- Use semantic HTML before adding styling workarounds.
- Keep visual styling consistent with a calm wellness aesthetic:
  - Soft, restrained colors.
  - Gentle mood-related color accents.
  - Comfortable spacing and readable typography.
  - Rounded surfaces used consistently rather than excessively.
  - Clear visual hierarchy.
- Do not communicate meaning through color alone.
- Respect `prefers-reduced-motion` for animations and transitions.
- Do not add decorative animations that interfere with journaling or reading.

## UI/UX Guidelines

- Produce balanced styling with clean layouts, responsive spacing, and accessible color contrast.
- Focus on readability and a calm journaling experience.
- Prefer semantic HTML elements such as `main`, `header`, `section`, and `article`.
- Ensure layouts are mobile responsive and use the established `sm`, `md`, and `lg` breakpoints appropriately.
- Keep interactions clear and predictable across mobile and desktop layouts.
- Do not generate overly complex animations.
- Prefer subtle transitions that support user feedback and respect `prefers-reduced-motion`.

## Component Design

Use accessible headless primitives with custom Tailwind styling.

- Prefer small, composable components.
- Keep components focused on one responsibility.
- Separate data-fetching logic from presentation when practical.
- Use controlled components for forms when validation or persistence is involved.
- Define component prop types explicitly.
- Avoid deeply nested components and overly large page components.
- Use semantic elements such as `button`, `form`, `label`, `main`, `nav`, `section`, and `article`.
- Do not use clickable `div` elements when a button or link is appropriate.
- Ensure dialogs, menus, popovers, tabs, and other interactive primitives support keyboard navigation and appropriate ARIA attributes.
- Preserve focus appropriately when opening, closing, or submitting interactive UI.

## Supabase and Data Access

- Keep Supabase client setup in a dedicated shared library module.
- Keep database access and Supabase queries in feature-specific service modules.
- Use TanStack Query for server state, caching, loading states, invalidation, and refetching.
- Do not duplicate Supabase queries across components.
- Use query keys that are stable, descriptive, and scoped to the relevant feature and user.
- Invalidate or update related queries after mutations.
- Handle loading, empty, error, and success states explicitly.
- Never expose service-role keys or private credentials in client-side code.
- Only use public environment variables intended for browser use.
- Validate environment configuration at startup where appropriate.
- Respect Supabase Row Level Security and assume that client-side checks are not sufficient for authorization.
- Do not log journal content, authentication tokens, personal data, or sensitive Supabase responses.
- Surface Supabase errors clearly through the project’s established notification or error UI.

## Authentication and Privacy

- Treat journal entries and mood data as private user data.
- Ensure queries are scoped to the authenticated user.
- Do not trust user IDs, ownership fields, or permissions supplied by the client.
- Use Supabase authentication and database policies as the source of authorization.
- Handle signed-out, loading, and expired-session states explicitly.
- Avoid storing sensitive journal content in browser storage unless explicitly required.
- Do not include private user content in analytics, debug output, error messages, or URLs.
- Provide clear feedback when authentication or persistence operations fail.

## State Management

Use the following division of responsibility:

- **TanStack Query:** Supabase data, remote loading states, caching, mutations, and synchronization.
- **Zustand:** Small client-only state such as UI preferences, transient filters, or local view state.
- **React state:** Local component state and short-lived form state.
- **URL state:** Shareable or navigational state such as filters or selected date ranges when appropriate.

Do not copy server state into Zustand or duplicate the same state across multiple stores.

## Forms and Validation

- Use semantic forms and labels.
- Validate required fields and input constraints before submitting.
- Preserve user-entered values when a submission fails.
- Show field-specific validation messages where possible.
- Prevent duplicate submissions while a mutation is pending.
- Provide clear success and failure feedback.
- Handle empty journal entries and invalid mood values according to the domain rules.
- Avoid silently trimming, discarding, or transforming user content unless that behavior is intentional and documented.

## Accessibility

Accessibility is required for all new UI.

- Use semantic HTML and correctly associated labels.
- Ensure full keyboard operation.
- Provide visible focus indicators.
- Maintain sufficient color contrast.
- Provide accessible names for icon-only controls.
- Use appropriate heading levels.
- Announce important asynchronous errors and status changes when necessary.
- Ensure dialogs and popovers manage focus correctly.
- Support reduced motion.
- Do not rely on color, icons, or position alone to communicate mood, status, or validation.

## Error Handling

- Handle expected errors explicitly and predictably.
- Fail fast when encountering invalid states.
- Provide useful, user-facing error states without exposing implementation details or sensitive information.
- Do not silently ignore errors.
- Do not swallow errors with broad `catch` blocks.
- Do not return success-shaped fallback data when an operation failed.
- Log only safe diagnostic information using the project’s established logging approach.
- Keep retry behavior intentional, especially for mutations and authentication operations.
- Include loading, empty, error, and success states for asynchronous features.
- Prefer explicit control flow over hidden side effects.

## Testing

Use Vitest and React Testing Library.

Prioritize tests for:

- Journal creation, editing, deletion, and failed persistence.
- Mood selection and validation.
- Authentication-related UI states.
- Loading, empty, error, and success states.
- Query invalidation after mutations.
- Accessibility and keyboard interaction for important controls.
- Regressions involving user ownership or data visibility.

Tests should focus on user-visible behavior and meaningful business logic rather than implementation details.

Prefer queries such as:

- `getByRole`
- `getByLabelText`
- `getByText`
- `findBy...`
- `queryBy...`

Avoid relying on internal component state, implementation-specific class names, or fragile DOM structure.

## Code Quality

- Follow the repository’s existing ESLint, Prettier, and TypeScript configuration.
- Make precise, focused changes.
- Reuse existing helpers and components before creating new ones.
- Avoid unrelated refactoring.
- Keep functions and components reasonably small.
- Use descriptive names rather than comments for ordinary logic.
- Add comments only when they explain a non-obvious decision or constraint.
- Do not leave debugging statements, temporary code, or unused imports.
- Preserve existing behavior unless the task explicitly requires a behavior change.
- Update directly related documentation when behavior or conventions change.

## Validation

Before considering a change complete:

1. Run the relevant formatter or formatting check.
2. Run ESLint on changed files or the project’s configured lint command.
3. Run TypeScript type-checking or the project’s configured build command.
4. Run focused Vitest and React Testing Library tests.
5. Verify responsive behavior and keyboard accessibility for UI changes.
6. Confirm that no secrets or sensitive journal data were added to source code or logs.

If a validation command fails, investigate the failure rather than suppressing it or weakening the configuration.