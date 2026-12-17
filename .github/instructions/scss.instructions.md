---
description: "Use when creating or modifying SCSS styles. Enforces the 3-tier hierarchy and CSS class naming conventions."
applyTo: "**/*.scss"
---

# SCSS Rules

- Three-tier hierarchy — check which layer you're editing:
  1. **Global shared** (`public/css/`) — `abm-` prefix, shared by applications
  2. **Application** (`app/src/styles.scss`) — `agh-` prefix
  3. **Component-scoped SCSS** (`.component.scss` files) — use flat, descriptive class names (e.g. `.content-wrapper`, `.button-container`)
- **Component-scoped SCSS** (`.component.scss` files): use **flat, descriptive class names** — no global prefix unless the existing selector is a shared contract
- **No nested BEM** (`&__element`) — use flat class declarations only
- **Responsive layout**: avoid media queries. Prefer intrinsic responsive patterns using CSS Grid or Flexbox (for example, `repeat(auto-fit, minmax(...))`, flexible wrapping, and fluid sizing)
- Use CSS custom properties (`--abm-*` for shared tokens, `--agh-*` for application tokens) — not hardcoded colors
- Use CSS variables exposed by the installed OpenNG UI theme when overriding its component styles; verify token names in the app theme
- Reuse existing layout classes (`ga-workflow-steps-container`, `ga-form-step-container`, `ga-two-field-line-container`) before creating new ones
- Component styles: budget warning at 4KB, error at 8KB
- See skill `scss-styling-architecture` for full patterns
