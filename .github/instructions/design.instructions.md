---
applyTo: "**/*.tsx, **/*.css"
---

# Design Instructions

## Design Direction

Build the Daily Journal as a calm, Notion-inspired workspace for writing and reviewing personal journal entries. Recreate the qualities of Notion's interface—clear hierarchy, generous whitespace, understated surfaces, inline editing, and efficient navigation—while keeping the implementation original to this project.

The interface should feel:

- Quiet, focused, and writing-first.
- Lightweight and content-oriented rather than dashboard-heavy.
- Consistent across journal entries, mood tracking, settings, and authentication.
- Familiar on desktop while remaining comfortable on mobile.

Do not use emoji in UI text, labels, buttons, empty states, notifications, icons, or decorative content. Use accessible text labels or the project's icon system instead. The one exception is moods: each mood shows its emoji beside its text label.

Do not use purple gradients. Avoid gradients by default; use solid, restrained colors and subtle borders to establish hierarchy.

## Layout and Navigation

- Use a spacious, centered content column for journal writing and reading.
- Use a compact sidebar or navigation rail on desktop when navigation requires it.
- Collapse or replace desktop navigation with a mobile-friendly control at smaller breakpoints.
- Keep primary writing content visually dominant over navigation and secondary metadata.
- Use consistent page gutters and a readable maximum content width.
- Prefer stacked, single-column layouts for journal content and forms.
- Use panels and cards sparingly; do not turn every section into a floating card.
- Keep navigation, page titles, dates, mood information, and actions easy to scan.

## Visual Language

- Prefer a warm off-white or neutral background with white or subtly tinted content surfaces.
- Use near-black or charcoal text for primary content and muted neutral text for secondary information.
- Use restrained borders and very subtle shadows; avoid heavy elevation.
- Use rounded corners consistently, but keep them modest and functional.
- Use a small, coherent color palette with gentle mood accents.
- Never communicate mood, status, or validation through color alone.
- Use typography with comfortable line height and clear size hierarchy.
- Preserve strong contrast for body text, controls, focus indicators, and error messages.
- Avoid visual noise, excessive decoration, dense dashboards, and unnecessary illustrations.

## Journal Experience

- Make the journal editor the primary interaction on journal pages.
- Support clear title, date, mood, and body-content hierarchy.
- Prefer inline or near-inline editing patterns where they improve the writing flow.
- Keep save, edit, and delete actions discoverable without competing with the content.
- Preserve entered content when a save operation fails.
- Keep empty states useful and calm, with a clear next action and no emoji.
- Make long-form reading comfortable through readable line length, spacing, and typography.
- Avoid interrupting writing with unnecessary dialogs, animations, or confirmation steps.

## Mood Tracking

- Present mood choices with text labels and accessible names.
- Show each mood's emoji from `src/features/mood/types.ts`, and hide it from assistive technology so that only the label is announced. Where space is too tight for the label, such as calendar days on small screens, keep a visible mood key and an accessible name.
- Use gentle, distinguishable color accents only as supporting context.
- Provide non-color cues such as labels, selected states, borders, or patterns.
- Keep mood history readable at a glance without introducing a visually noisy chart.
- Use concise supporting metadata and consistent date formatting.

## UI Components and States

- Prefer semantic HTML elements such as `main`, `header`, `nav`, `section`, `article`, `form`, and `button`.
- Use accessible headless primitives with custom Tailwind styling.
- Use real buttons and links for actions; do not make non-interactive elements clickable.
- Provide visible hover, focus, active, disabled, loading, empty, error, and success states.
- Use subtle borders, background changes, and typography to communicate state.
- Ensure icon-only controls have accessible names and tooltips where appropriate.
- Keep destructive actions visually clear without using alarmist decoration.
- Preserve focus when opening, closing, submitting, or cancelling interactive controls.

## Responsive Behavior

- Design mobile-first and validate layouts at `sm`, `md`, and `lg` breakpoints.
- Ensure journal text, forms, navigation, charts, and action controls work without horizontal scrolling.
- Maintain comfortable touch targets on mobile.
- Reflow sidebars, metadata, and action groups rather than shrinking content until it becomes difficult to use.
- Keep primary actions accessible near the content they affect on every viewport.

## Motion

- Do not generate complex, decorative, or attention-seeking animations.
- Use short, subtle transitions only when they clarify interaction or state changes.
- Respect `prefers-reduced-motion` with appropriate Tailwind motion-reduction utilities.
- Never animate journal content in a way that disrupts reading or writing.

## Implementation Guidance

- Use Tailwind CSS utilities and existing design tokens before adding custom CSS.
- Reuse existing components and interaction patterns before creating new ones.
- Keep class lists readable and follow the repository's Tailwind class-order conventions.
- Extract repeated visual patterns into focused, reusable components.
- Keep design changes scoped to the relevant feature and preserve existing behavior.
- Test keyboard navigation, focus visibility, responsive layout, and accessible names for important controls.
