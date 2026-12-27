---
applyTo: "**/*.css, **/*.ts, **/*.tsx"
---
# CSS and Tailwind coding standards

## Purpose
These instructions define how AI assistants should write and modify styling in this repository. Use Tailwind CSS as the primary styling approach unless existing code clearly uses a different pattern.

---

## Tailwind First
- Prefer Tailwind utility classes over writing new CSS
- Use CSS only when:
  - Tailwind cannot express the styling cleanly
  - Defining reusable tokens via CSS variables
  - Complex selectors or animations are required
- Do not introduce a second styling system unless the repo already uses it

---

## Class Organization
- Keep class lists readable and consistent
- Group utilities in this order when possible:
  1. Layout & positioning
  2. Flex/Grid & alignment
  3. Spacing (margin, padding)
  4. Sizing (width, height, min/max-width/height)
  5. Typography (font, text, leading, tracking)
  6. Background (background-color, background-image, background-position, background-size)
  7. Borders (border, border-radius, border-color)
  8. Effects (box-shadow, opacity)
  10. Transitions & Animations (transition, animate)
  11. State variants (hover, focus, active, disabled)
- Prefer multiline `className` formatting for long lists of utilities

---

## Reuse & Abstractions
- If a class pattern repeats 3+ times, extract a reusable component
- Prefer small wrapper components over shared CSS files
- Use a class merge helper consistently (`clsx`, `tailwind-merge`, or `cn`)

---

## Reponsive Design
- Mobile-first approach
- Use breakpoints consistently: `sm`, `md`, `lg`, `xl`, `2xl`
- Avoid excessive breakpoints on a single element

---

## Accessibility & States
- Always include visible focus styles for interactive elements
- Ensure sufficient color contrast
- Include disabled states where applicable
- Use semantic HTML and `aria-*` attributes when needed

---

## Custon CSS Rules
When writing CSS:
- Use CSS variables for theme tokens (colors, spacing, typography)
- Keep selectors shallow
- Avoid `!important` unless fixing third-party conflicts
- Prefer Tailwind layers (`@layer base/components/utilities`) when relevant

---

## Animations & Motion
- Keep animations subtle and purposeful
- Respect reduced motion preferences using `motion-reduce:`

---

## File & Naming Conventions
- Use `kebab-case.css` for CSS files
- Keep global styles minimal and intentional

---

## When in doubt
- Prefer Tailwind utilities and small reusable components
- Match existing repository styling patterns
- Choose clarity and accessibility over visual cleverness

