---
name: stitch-html-parsing
description: "Use when parsing Stitch (Google) generated HTML to extract UI intent for Angular implementation. Covers: identifying and stripping Stitch scaffolding (Tailwind CDN, emulated PrimeNG classes, Google Fonts, inline configs), DOM-walking extraction of layout/blocks/labels/icons/charts, Tailwind-to-SCSS-token mapping, Material Symbols-to-PrimeIcons mapping, data-need identification from hardcoded sample values, and structured brief generation."
argument-hint: "Pasted Stitch HTML or path to .html file"
---

# Stitch HTML Parsing

## When to Use
- Receiving Stitch (Google) generated HTML to convert into Angular components
- Stripping prototyping scaffolding from HTML before implementation planning
- Mapping Tailwind utility classes to project SCSS design tokens
- Mapping Material Symbols icon names to PrimeIcons equivalents
- Extracting data needs from hardcoded sample values in a prototype

Pairs with: `primeng-mapping`, `angular-component`, `accessibility-best-practices`, `api-endpoint-discovery`.

---

## 1. Identify Stitch Scaffolding

Stitch output is a self-contained prototyping shell. The following elements are **scaffolding** — they must be stripped and never carried into implementation. Mark each as ignored in your output.

| Scaffolding element | How to recognize |
|---------------------|-----------------|
| Tailwind CDN | `<script src="https://cdn.tailwindcss.com">` |
| Inline Tailwind config | `<script>tailwind.config = { … }</script>` |
| Google Fonts links | `<link href="https://fonts.googleapis.com/…">` |
| Emulated PrimeNG styles | `<style>` blocks containing `.p-card`, `.p-button`, `.p-inputtext`, `.p-tag`, `.p-badge` class definitions — these are CSS stand-ins, not real PrimeNG |
| Hardcoded sample data | Fake names, dates, numbers, status values used to fill the prototype |
| Fake hover tooltips | `title="…"` attributes used as tooltip placeholders |
| Inline SVG charts | `<svg>` elements rendering donut/bar/sparkline charts — treat as **visual intent only** |

**Rule**: if an element only exists to make the prototype render standalone, it is scaffolding.

---

## 2. Parse the DOM

Walk the HTML and extract these categories:

### 2.1 Layout Containers
- Top-level grid/flex structure
- Breakpoint modifiers (`md:`, `lg:`, `xl:`)
- Max-widths, min-widths, spacing rhythm (gap, padding, margin patterns)
- Fixed/sticky regions (header, sidebar, footer)

### 2.2 Semantic Blocks
Group by intent: header, navigation, filters, KPI tiles, charts, tables, forms, panels, footers, action bars.

### 2.3 Text Content
Extract every French label, heading, helper text, placeholder, and button caption **verbatim**. The user-visible copy is the source of truth — do not translate, abbreviate, or paraphrase.

### 2.4 Interactive Elements
Record each input, button, toggle, tab, menu, link with:
- Element type and HTML attributes (`type=date`, `type=text`, `role`, `aria-*`)
- Visible label or placeholder
- Implied behavior (filter, submit, navigate, toggle)

### 2.5 Icons
Collect every `<span class="material-symbols-outlined">icon_name</span>` or similar icon reference. Record the icon name for remapping in step 5.

### 2.6 Inline Charts
For each `<svg>` chart or chart-like element, capture:
- Chart type: donut, bar, line, sparkline, gauge
- Number of series / segments
- Legend labels
- Whether values are absolute or percentages

Do **not** preserve the SVG markup.

---

## 3. Map Tailwind to Project SCSS Tokens

Every Tailwind utility class in the Stitch output must be mapped to the project's design tokens. Never preserve raw Tailwind classes in implementation.

### Mapping strategy

1. **Colors** — match Tailwind color utilities to PrimeNG CSS custom properties already used in the codebase:

   | Tailwind | Project token |
   |----------|--------------------|
   | `bg-primary`, `text-primary` | `var(--p-primary-color)` |
   | `text-gray-*`, `text-surface-*` | `var(--p-text-color)` or `var(--p-text-muted-color)` |
   | `text-blue-500`, `bg-blue-500` | `var(--p-blue-500)` |
   | `text-green-*`, `bg-green-*` | `var(--p-green-500)` / `var(--p-green-600)` |
   | `text-red-*`, `bg-red-*` | `var(--p-red-500)` / `var(--p-red-600)` |
   | `text-orange-*`, `bg-orange-*` | `var(--p-orange-500)` |

   The codebase uses the `--p-{color}-{shade}` palette (500/600 most common). Avoid introducing shades not already in use without justification.

2. **Component tokens** — when styling elements that mirror PrimeNG component internals, use the component's own design tokens:

   | Pattern | Token |
   |---------|-------|
   | Card-like title | `var(--p-card-title-font-size)`, `var(--p-card-title-font-weight)` |
   | Card body spacing | `var(--p-card-body-padding)` |
   | Accordion header spacing | `var(--p-accordion-header-padding)` |
   | Menu item spacing | `var(--p-menu-item-padding)` |
   | Input border | `var(--p-inputtext-hover-border-color)` |
   | Icon-only button width | `var(--p-button-icon-only-width)` |

3. **Spacing** — translate Tailwind spacing (`p-4`, `gap-6`, `mb-2`) to `rem` values (1 unit = 0.25rem). Prefer project layout classes from `global-style.scss` when they match:
   - `.ga-workflow-steps-container` — centered content grid
   - `.ga-form-step-container` — form layout with label spacing
   - `.ga-two-field-line-container` — two-column field layout (with `.same-width` modifier)
   - `.ga-radio-container` — radio button row
   - `.ga-form-section-title` — section heading with bottom border
   - `.ga-label-with-tooltip-wrapper` — label + info icon row

4. **Typography** — `text-sm`, `text-lg`, `font-semibold` → check if `.ga-form-section-title` or a PrimeNG component token matches before introducing custom styles.

5. **Borders/Rounds** — PrimeNG component defaults handle border-radius and borders. Only add explicit styles when the design deviates from PrimeNG defaults.

### When no project token exists

Use PrimeNG CSS custom properties (`var(--p-*)`) as first choice, then plain CSS values as fallback. Never use Tailwind classes or `@apply`.

---

## 4. Map Emulated PrimeNG to Real Components

Stitch often renders PrimeNG-like elements using plain HTML + CSS classes. Map each to the real PrimeNG component:

| Stitch emulation | Real PrimeNG component | Notes |
|------------------|----------------------|-------|
| `<div class="p-card">` | `<p-card>` | Use `Card` standalone import |
| `<button class="p-button">` | `<p-button>` or `[pButton]` | Check `primeng-mapping` skill for directive vs component |
| `<input class="p-inputtext">` | `<input pInputText>` | Directive on native input |
| `<span class="p-tag">` | `<p-tag>` | With `[severity]` and `[value]` |
| `<span class="p-badge">` | `<p-badge>` | Or `[pBadge]` directive |
| `<div class="p-datatable">` | `<p-table>` | With `[value]`, `<ng-template>` columns |
| `<div class="p-dialog">` | `<p-dialog>` | With `[(visible)]` binding |
| `<div class="p-tabview">` | `<p-tabs>` | PrimeNG v20 uses `Tabs` |

Load the `primeng-mapping` skill for the full component catalog and correct import paths.

---

## 5. Map Material Symbols to PrimeIcons

Stitch uses Google Material Symbols. This project uses PrimeIcons.

### Procedure

1. **Search existing usages first**: grep the codebase for `pi pi-` to find PrimeIcons already in use. Prefer consistency with existing icon choices.

2. **Common mappings**:

   | Material Symbol | PrimeIcon |
   |----------------|-----------|
   | `search` | `pi pi-search` |
   | `close` | `pi pi-times` |
   | `add` / `add_circle` | `pi pi-plus` |
   | `edit` / `edit_square` | `pi pi-pencil` |
   | `delete` | `pi pi-trash` |
   | `visibility` | `pi pi-eye` |
   | `visibility_off` | `pi pi-eye-slash` |
   | `download` | `pi pi-download` |
   | `upload` | `pi pi-upload` |
   | `filter_list` | `pi pi-filter` |
   | `sort` | `pi pi-sort` |
   | `chevron_right` | `pi pi-chevron-right` |
   | `chevron_left` | `pi pi-chevron-left` |
   | `expand_more` | `pi pi-chevron-down` |
   | `expand_less` | `pi pi-chevron-up` |
   | `check` / `check_circle` | `pi pi-check` / `pi pi-check-circle` |
   | `error` / `warning` | `pi pi-exclamation-triangle` |
   | `info` | `pi pi-info-circle` |
   | `person` | `pi pi-user` |
   | `group` | `pi pi-users` |
   | `calendar_today` | `pi pi-calendar` |
   | `settings` | `pi pi-cog` |
   | `home` | `pi pi-home` |
   | `menu` | `pi pi-bars` |
   | `more_vert` | `pi pi-ellipsis-v` |
   | `more_horiz` | `pi pi-ellipsis-h` |
   | `print` | `pi pi-print` |
   | `attach_file` | `pi pi-paperclip` |
   | `refresh` | `pi pi-refresh` |
   | `arrow_back` | `pi pi-arrow-left` |
   | `arrow_forward` | `pi pi-arrow-right` |
   | `logout` | `pi pi-sign-out` |
   | `description` / `article` | `pi pi-file` |
   | `bar_chart` / `analytics` | `pi pi-chart-bar` |
   | `pie_chart` | `pi pi-chart-pie` |
   | `trending_up` | `pi pi-chart-line` |
   | `notifications` | `pi pi-bell` |

3. **No equivalent found**: flag the icon in the output with `⚠ NO PRIMEICON MATCH: <material-symbol-name>`. The implementer should either pick the closest alternative or use a custom SVG icon.

---

## 6. Extract Data Needs

Every hardcoded value in the Stitch prototype represents a data field. Walk the markup and record:

| uiLabel (French) | inferredField | cardinality | format |
|-------------------|---------------|-------------|--------|
| *(visible label)* | *(camelCase field name)* | `single` / `list` / `paginated` | date / number / text / enum / currency / boolean |

**Rules**:
- If a value appears inside a table row, the row fields share `list` or `paginated` cardinality.
- If a value appears on a KPI tile, it is `single`.
- Enum fields: list the observed values from the prototype (e.g. `"En cours"`, `"Validé"`, `"Rejeté"`).
- Do **not** resolve API endpoints here — that is the responsibility of the `api-endpoint-discovery` skill.

---

## 7. Output Format

Assemble the parsed results into this structure:

```
## Stitch Parse: [short description]

### Scaffolding Removed
[list of scaffolding elements identified and stripped — from step 1]

### Layout
[from step 2.1]

### Semantic Blocks
[from step 2.2 — grouped blocks with brief descriptions]

### Text Content
[from step 2.3 — French labels preserved verbatim]

### Interactive Elements
[from step 2.4]

### Component Mapping
| Stitch element | PrimeNG component | Existing project wrapper |
|---|---|---|

[from steps 4 + primeng-mapping skill]

### Icon Mapping
| Material Symbol | PrimeIcon |
|---|---|

[from step 5]

### Design Token Mapping
[notable Tailwind → SCSS mappings from step 3]

### Charts
[from step 2.6 — chart type, series, recommended p-chart config]

### Data Needs
| uiLabel | inferredField | cardinality | format |
|---|---|---|---|

[from step 6]
```

This output feeds into planning and implementation agents. It does not make implementation decisions — those belong to `angular-component` and `primeng-mapping` skills.
