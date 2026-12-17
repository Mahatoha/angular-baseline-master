---
name: primeng-mapping
description: "Use when mapping UI patterns to OpenNG UI components in this project. Covers component imports, standalone vs module style, forms, data display, overlays, menus, layout, feedback, and project wrappers."
argument-hint: "UI pattern to map (e.g. 'data table with filters', 'multi-step form', 'confirmation dialog')"
---

# OpenNG UI Component Mapping

OpenNG UI package: [@openng/optimus-ui](https://www.npmjs.com/package/@openng/optimus-ui)

## When to Use
- Choosing which OpenNG UI component fits a UI element from a design image or spec
- Checking the correct import path and import style for a component
- Verifying whether a standalone class or NgModule import is available
- Finding project-specific wrappers that extend OpenNG UI components

---

## 1. Import Rules

This project uses `@openng/optimus-ui`; verify component behavior against the installed package version.

**Import path pattern**: import from `@openng/optimus-ui/<component>` and follow existing local usage.

```ts
// Correct
import { Button } from "@openng/optimus-ui/button";

// Forbidden — ESLint will error
import { Button } from "@openng/optimus-ui";
```

**Standalone vs Module**: this codebase mixes both styles. Match the style used by surrounding components in the same feature area. When starting a new feature, prefer the standalone class import.

```ts
// Standalone class (preferred for new code)
import { Button } from "@openng/optimus-ui/button";
imports: [Button]

// Module (acceptable when surrounding code uses it)
import { ButtonModule } from "@openng/optimus-ui/button";
imports: [ButtonModule]
```

---

## 2. Component Catalog

Components used in the project, organized by category. See [./references/component-catalog.md](./references/component-catalog.md) for the full mapping table with import paths, classes, and modules. Confirm each entry point in the installed OpenNG package before use.

### Form Controls

| UI pattern | Component | Import path |
|------------|-----------|-------------|
| Text input | `InputText` | `@openng/optimus-ui/inputtext` |
| Number input | `InputNumber` | `@openng/optimus-ui/inputnumber` |
| Dropdown / single select | `Select` | `@openng/optimus-ui/select` |
| Multi-select | `MultiSelect` | `@openng/optimus-ui/multiselect` |
| Date picker | `DatePicker` | `@openng/optimus-ui/datepicker` |
| Checkbox | `Checkbox` | `@openng/optimus-ui/checkbox` |
| Toggle button group | `SelectButton` | `@openng/optimus-ui/selectbutton` |
| Autocomplete | `AutoComplete` | `@openng/optimus-ui/autocomplete` |
| Rich text editor | `Editor` | `@openng/optimus-ui/editor` |
| File upload | `FileUpload` | `@openng/optimus-ui/fileupload` |
| OTP input | `InputOtp` | `@openng/optimus-ui/inputotp` |
| Key filter directive | `KeyFilter` | `@openng/optimus-ui/keyfilter` |

### Buttons & Actions

| UI pattern | Component | Import path |
|------------|-----------|-------------|
| Standard button | `Button` | `@openng/optimus-ui/button` |
| Button directive | `ButtonDirective` | `@openng/optimus-ui/button` |
| Split button (primary + menu) | `SplitButtonModule` | `@openng/optimus-ui/splitbutton` |

### Data Display

| UI pattern | Component | Import path |
|------------|-----------|-------------|
| Data table | `Table` / `TableModule` | `@openng/optimus-ui/table` |
| Card | `Card` | `@openng/optimus-ui/card` |
| Panel (collapsible) | `Panel` | `@openng/optimus-ui/panel` |
| Accordion | `Accordion`, `AccordionPanel` | `@openng/optimus-ui/accordion` |
| Progress bar | `ProgressBar` | `@openng/optimus-ui/progressbar` |
| Inline message | `Message` | `@openng/optimus-ui/message` |

> **`<p-message>` syntax**: use **content projection**, not the deprecated `text` attribute.
> ```html
> <!-- Correct -->
> <p-message severity="error">Mon message d'erreur</p-message>
>
> <!-- Deprecated — do NOT use -->
> <p-message severity="error" text="Mon message d'erreur" />
> ```

### Overlays & Dialogs

| UI pattern | Component | Import path |
|------------|-----------|-------------|
| Modal dialog | `DialogModule` | `@openng/optimus-ui/dialog` |
| Dynamic dialog (programmatic) | `DialogService`, `DynamicDialogRef`, `DynamicDialogConfig` | `@openng/optimus-ui/dynamicdialog` |
| Confirmation dialog | `ConfirmDialog` | `@openng/optimus-ui/confirmdialog` |
| Confirmation popup | `ConfirmPopupModule` | `@openng/optimus-ui/confirmpopup` |
| Popover | `Popover` | `@openng/optimus-ui/popover` |
| Toast notification | `Toast` | `@openng/optimus-ui/toast` |
| Tooltip | `Tooltip` | `@openng/optimus-ui/tooltip` |

### Navigation & Menus

| UI pattern | Component | Import path |
|------------|-----------|-------------|
| Context menu | `Menu` / `MenuModule` | `@openng/optimus-ui/menu` |
| Side navigation tree | `PanelMenuModule` | `@openng/optimus-ui/panelmenu` |
| Breadcrumb | `BreadcrumbModule` | `@openng/optimus-ui/breadcrumb` |
| Toolbar | `Toolbar` / `ToolbarModule` | `@openng/optimus-ui/toolbar` |

### Layout

| UI pattern | Component | Import path |
|------------|-----------|-------------|
| Horizontal divider | `Divider` | `@openng/optimus-ui/divider` |
| Input group (prefix/suffix) | `InputGroup` + `InputGroupAddon` | `@openng/optimus-ui/inputgroup` + `@openng/optimus-ui/inputgroupaddon` |
| Multi-step wizard | `StepperModule` | `@openng/optimus-ui/stepper` |

### Services & Utilities

| Purpose | Export | Import path |
|---------|--------|-------------|
| Menu item model | `MenuItem` | `@openng/optimus-ui/api` |
| Icon definitions | OpenNG icon exports | `@openng/icons` |
| Select option model | `SelectItem` | `@openng/optimus-ui/api` |
| Button severity type | `ButtonSeverity` | `@openng/optimus-ui/button` |
| Confirmation service | `ConfirmationService` | `@openng/optimus-ui/api` |
| Message/toast service | `MessageService` | `@openng/optimus-ui/api` |
| Global config | `Optimus`, `provideOptimus` | `@openng/optimus-ui/config` |
| Ripple directive | `Ripple` | `@openng/optimus-ui/ripple` |

---

## 3. Theme Configuration

Each app provides its own OpenNG UI theme preset via `provideOptimus()` in `app.config.ts`:

```ts
provideOptimus({
    theme: {
        preset: appTheme,   // imported from ./app.theme
    },
})
```

- **Agents**: `apps/gestion-acte-agents/src/app/app.theme.ts`
- **Usagers**: `apps/gestion-acte-usagers/src/app/app.theme.ts`

Do not create component-level theme overrides. Use the app-level preset and SCSS variables from `apps/*/src/styles/`.

---

## 4. Dynamic Dialogs

This project uses OpenNG UI `DynamicDialog` for programmatic dialogs opened from services:

```ts
// Opening
this.dialogService.open(MyDialogComponent, {
    header: "Confirmation",
    width: "50vw",
    data: { /* passed to DynamicDialogConfig */ }
});

// Inside the dialog component
private readonly config = inject(DynamicDialogConfig);
private readonly ref = inject(DynamicDialogRef);
```

`DialogService` is provided at the **route level** in `providers[]`, not globally.

---

## 5. Event Types

Some components export typed event interfaces — use them instead of `any`:

| Component | Event type | Import path |
|-----------|-----------|-------------|
| `Select` | `SelectChangeEvent` | `@openng/optimus-ui/select` |
| `AutoComplete` | `AutoCompleteCompleteEvent`, `AutoCompleteSelectEvent` | `@openng/optimus-ui/autocomplete` |
| `FileUpload` | `FileSelectEvent` | `@openng/optimus-ui/fileupload` |
