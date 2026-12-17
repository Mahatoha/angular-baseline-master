---
name: scss-styling-architecture
description: "Use when creating, reviewing, or modifying SCSS styles in this project. Covers: 3-tier SCSS hierarchy, CSS custom properties, layout utility classes (ga-workflow-steps-container, ga-form-step-container, ga-two-field-line-container), PrimeNG component overrides, agents corporate theme, usagers DSFR theme, and bundle size budgets."
argument-hint: "styling scope or concern (e.g. 'agents sidebar', 'form layout', 'usagers DSFR colors', 'PrimeNG table override')"
---

# SCSS Styling Architecture

## When to Use
- Adding or modifying SCSS for a component or page
- Creating PrimeNG component style overrides
- Choosing the right layer for a new CSS class
- Using layout utility classes for form/workflow layouts
- Working with CSS custom properties for theming
- Reviewing style budget compliance

---

## 1. Three-Tier Hierarchy

Styles are organized in three layers. Always place new styles in the correct layer.

| Layer | Prefix | Location | Imported via | Purpose |
|-------|--------|----------|-------------|---------|
| **Global shared** | `ga-` | `public/css/` | Both `styles.scss` files | Layout utilities + PrimeNG overrides shared by both apps |
| **Agents** | `gaa-` | `apps/gestion-acte-agents/src/styles/` | Agents `styles.scss` | Corporate dark blue theme |
| **Usagers** | `gau-` | `apps/gestion-acte-usagers/src/styles/` | Usagers `styles.scss` | DSFR (French gov design system) theme |

### Decision guide

| Question | Answer → Layer |
|----------|----------------|
| Used by both apps? | → Global shared (`public/css/`) |
| Agents-only PrimeNG override? | → `gaa-primeng.scss` |
| Usagers-only PrimeNG override? | → `gau-primeng.scss` |
| App-level CSS variables? | → `gaa-theme-var.scss` or `gau-theme-var.scss` |
| Component-scoped style? | → Component's own `.component.scss` |

---

## 2. Global Shared Files (`public/css/`)

### `global-style.scss` — Layout Utility Classes

These classes are reused across many components. Prefer them over custom layout CSS.

| Class | Purpose | Key properties |
|-------|---------|----------------|
| `.ga-workflow-steps-container` | Centered form layout | `display: grid; place-content: center; grid-template-columns: minmax(min-content, 800px)` |
| `.ga-form-step-container` | Form input groups with error text | Grid layout with label padding, error text styling |
| `.ga-form-field-required` | Required field label | Adds red `*` via `::after` pseudo-element |
| `.ga-form-section-title` | Section heading with border | `color: #495057; border-bottom: 2px solid` |
| `.ga-two-field-line-container` | Two-column field layout | CSS Grid with named areas: `first-field-label/input`, `second-field-label/input` |
| `.ga-label-with-tooltip-wrapper` | Label + info icon | Flex row with gap, primary-color icon |

#### Two-column layout usage

```html
<div class="ga-two-field-line-container">
    <label class="first-field-label ga-form-field-required">Champ 1</label>
    <div class="first-field-input">
        <input pInputText formControlName="field1" />
    </div>
    <label class="second-field-label">Champ 2</label>
    <div class="second-field-input">
        <input pInputText formControlName="field2" />
    </div>
</div>
```

Use `.same-width` modifier for equal-width columns:
```html
<div class="ga-two-field-line-container same-width">...</div>
```

### `global-primeng-style.scss` — Shared PrimeNG Overrides

Contains shared PrimeNG component customizations applied via CSS class modifiers:

| Class | Applied to | Purpose |
|-------|-----------|---------|
| `.ga-search-criterion` | `p-datepicker`, `p-select`, `p-autocomplete` | Enforces min-width for search filter inputs |
| `.ga-readonly-text-editor` | `p-editor` | Hides toolbar, shows read-only content |
| `.ga-single-line-input-container` | `p-fileupload` | Inline file upload layout (content + buttons side by side) |
| `.ga-multi-line-input-container` | `p-fileupload` | Stacked file upload layout |
| `.ga-date-acte-input` | `p-datepicker` | Full-width date input |

---

## 3. Agents Theme (`apps/gestion-acte-agents/src/styles/`)

### `gaa-theme-var.scss` — CSS Custom Properties

```scss
:root {
    --gaa-background-color: #d9d9d9;
    --gaa-blue-color: #20294e;
}
```

### `gaa-primeng.scss` — Agents PrimeNG Overrides

Imports global PrimeNG styles, then adds agents-specific overrides:

```scss
@import url("../../../../public/css/global-primeng-style.scss");

p-menu.gaa-sidebar { /* sidebar layout */ }
p-card.gaa-info-card { background: var(--gaa-blue-color); color: #ffffff; }
p-panelmenu.gaa-nav-sidebar { /* navigation menu */ }
```

**Pattern:** Use `p-component.gaa-class-name` selector to scope overrides to specific instances.

---

## 4. Usagers Theme (`apps/gestion-acte-usagers/src/styles/`)

### `gau-theme-var.scss` — DSFR Custom Properties

Follows the French government Design System (DSFR) color palette:

```scss
:root {
    --main-app-background: #edebec;
    --main-app-font-family: Marianne, arial, sans-serif;
    --blue-france-sun-113: #000091;
    --blue-france-850: #cacafb;
    --blue-france-925: #e3e3fd;
    --blue-france-950: #ececfe;
    --blue-france-975: #f5f5fe;
    --blue-france-main-525: #6a6af4;
}
```

### `gau-primeng.scss` — Usagers PrimeNG Overrides

```scss
@import url("../../../../public/css/global-primeng-style.scss");

p-toolbar.gau-header-toolbar { /* gradient header */ }
p-button.gau-main-button { /* large action button */ }
```

### `gau-utils.scss` — Utility Classes

Small utility classes specific to usagers: `.flex-button-container`, `.h-full`.

---

## 5. Component-Scoped Styles

Component `.component.scss` files contain styles scoped to that component via Angular's view encapsulation.

**Rules:**
- Keep component styles minimal — reuse global layout classes
- Component styles budget: warning at **4KB**, error at **8KB**
- Use `::ng-deep` sparingly and only when PrimeNG encapsulation blocks styling
- Prefer CSS custom properties over hardcoded colors

---

## 6. PrimeNG Override Pattern

When overriding PrimeNG component styles, follow this pattern:

```scss
// 1. Scope with a CSS class on the PrimeNG component
// Template: <p-card class="gaa-my-custom-card">

// 2. Use the class as a parent selector
p-card.gaa-my-custom-card {
    .p-card-body {
        padding: 0;
    }
    .p-card-title {
        font-size: 1.2rem;
    }
}
```

**Rules:**
- Always scope overrides with a custom CSS class — never override bare PrimeNG selectors globally
- Use PrimeNG CSS variables (`--p-*`) when available instead of hardcoding values
- Place shared overrides in `global-primeng-style.scss`, app-specific in `gaa-primeng.scss` / `gau-primeng.scss`

---

## Checklist

- [ ] New CSS class placed in the correct tier (global / agents / usagers / component)
- [ ] Prefix matches the tier (`ga-`, `gaa-`, `gau-`)
- [ ] CSS custom properties used instead of hardcoded colors
- [ ] Existing layout utility classes reused where applicable
- [ ] PrimeNG overrides scoped with a custom CSS class
- [ ] Component styles within budget (< 4KB warning, < 8KB error)
