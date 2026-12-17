---
name: angular-component
description: "Use when creating, reviewing, or modifying Angular components in this project. Covers: standalone component boilerplate, ChangeDetectionStrategy.OnPush, inject()-only DI, selector prefixes by scope (abm-, agh-), signals and RxJS interop patterns, and PrimeNG imports[] conventions."
argument-hint: "component scope or feature area (e.g. 'agents dashboard card' or 'common loading utility')"
---

# Angular Component Pattern

## When to Use
- Creating a new Angular component in `apps/` or `libs/`
- Reviewing a component for repo convention drift
- Refactoring a component from older Angular patterns
- Building a presentational, container, or shell/layout component
- Choosing selector style, state style, or PrimeNG imports for a component

---

## 1. Choose Scope First

Pick the component scope before writing the decorator. Scope decides the selector prefix and where the component should live.

| Scope | Prefix | Typical locations |
|-------|--------|-------------------|
| Common/shared | `abm-` | `libs/shared/common/**`, `libs/features/common/**` |
| angular-host | `agh-` | `app/**`, `libs/core/**`, `libs/features/angular-host/**`, `libs/shared/angular-host/**` |

**Rules:**
- Use the prefix that matches the owning app or library scope
- Prefer element selectors for normal UI components
- Attribute selectors are acceptable for layout, shell, or infrastructure-style components

---

## 2. Base Boilerplate

All components should default to standalone-style authoring with `ChangeDetectionStrategy.OnPush` and field-level `inject()`.

```ts
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Button } from 'primeng/button';

@Component({
    selector: 'agh-example-card',
    imports: [Button],
    templateUrl: './example-card.component.html',
    styleUrl: './example-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExampleCardComponent {
    private readonly service = inject(ExampleService);

    protected readonly isExpanded = signal(false);
    protected readonly label = computed(() => this.isExpanded() ? 'Masquer' : 'Afficher');

    protected toggle(): void {
        this.isExpanded.update((value) => !value);
    }
}
```

**Rules:**
- Always set `changeDetection: ChangeDetectionStrategy.OnPush`
- Use `inject()` for DI — never constructor parameter injection
- Keep Angular, shared, and PrimeNG dependencies in the decorator `imports[]`
- Add `standalone: true` when the local area is explicit about it; otherwise follow the surrounding Angular 20 component style
- Constructors are allowed only for setup work, not dependency injection

---

## 3. Selector Decision

Use the simplest selector that matches the component role.

**Element selector by default:**
```ts
selector: 'agh-informations-prealables'
```

**Attribute selector for shell or utility components:**
```ts
selector: '[abmProgressBar]'
```

**Use attribute selectors when:**
- The component decorates existing markup
- The component behaves like a shell or layout fragment
- The nearby code already uses attribute selectors for the same family of components

Do not force an element selector if the surrounding area already uses attribute selectors consistently.

---

## 4. DI and Component State

Use `inject()` for services, tokens, and platform utilities. Use signals for local mutable UI state and `computed()` for derived state.

```ts
private readonly authQuery = inject(AuthQuery);
private readonly router = inject(Router);

protected readonly menuOpen = signal(false);
protected readonly canEdit = computed(() => this.authQuery.isAdmin() && this.menuOpen());
```

**Rules:**
- `signal()` or `WritableSignal` for local mutable state
- `computed()` for view-model or derived state
- Keep business state in the store/query/service layer when it outgrows local UI concerns
- Do not introduce constructor DI just to follow older Angular habits

---

## 5. RxJS and Signal Interop

This repo uses both signals and observables. Prefer the clearest pattern for the local component.

**Bridge an observable into a signal when the template reads better as signal state:**
```ts
import { computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

private readonly recordsQuery = inject(RecordsQuery);

protected readonly records = toSignal(this.recordsQuery.selectAll(), { initialValue: [] });
protected readonly hasRecords = computed(() => this.records().length > 0);
```

**Keep `Observable` + `AsyncPipe` when that is already the clearer local pattern:**
```ts
protected readonly user$ = this.userQuery.selectActive();
```

**Rules:**
- Use `toSignal()` for observable-to-signal interop when it simplifies component state
- Use `computed()` instead of duplicating derived values in mutable state
- Do not force a signal-only rewrite when `Observable` + `AsyncPipe` is simpler and already established nearby

---

## 6. PrimeNG Imports

PrimeNG dependencies belong in the component decorator `imports[]`.

```ts
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';

@Component({
    selector: 'abm-example',
    imports: [Card, Button],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './example.component.html',
})
export class ExampleComponent {}
```

This codebase mixes standalone PrimeNG classes and PrimeNG modules. Match the surrounding feature unless there is a strong reason to normalize the style in the touched area.

**Rules:**
- Keep PrimeNG dependencies inline in `imports[]`
- Prefer the style already used by nearby components in the same feature
- Do not claim that only standalone class imports are valid if the local area still uses PrimeNG modules

---

## 7. Common Archetypes

### Minimal Presentational Component

Use for static or mostly input-driven UI.

```ts
import { ChangeDetectionStrategy, Component, input, InputSignal } from '@angular/core';
import { Card } from 'primeng/card';

@Component({
    selector: 'abm-summary-card',
    imports: [Card],
    templateUrl: './summary-card.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryCardComponent {
    public readonly title: InputSignal<string> = input.required();
    public readonly subtitle: InputSignal<string> = input('');
}
```

### Container Component With Interop

Use when composing service or query state for the template.

```ts
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TableModule } from 'primeng/table';

@Component({
    selector: 'agh-role-agents',
    imports: [TableModule],
    templateUrl: './role-agents.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoleAgentsComponent {
    private readonly query = inject(RoleAgentsQuery);

    protected readonly roles = toSignal(this.query.selectAll(), { initialValue: [] });
    protected readonly hasResults = computed(() => this.roles().length > 0);
}
```

### Shell or Utility Component

Use an attribute selector when the component augments existing structure.

```ts
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

@Component({
    selector: '[aghSidebarToggle]',
    templateUrl: './sidebar-toggle.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarToggleComponent {
    protected readonly open = signal(false);
    protected readonly cssClass = computed(() => this.open() ? 'is-open' : 'is-closed');
}
```

---

## 8. Review Checklist

- [ ] Selector prefix matches the component scope: `abm-` or `agh-`
- [ ] Selector style matches the component role: element by default, attribute for shell/utility cases
- [ ] `ChangeDetectionStrategy.OnPush` is set
- [ ] Dependencies use `inject()`, not constructor DI
- [ ] Angular, shared, and PrimeNG dependencies are declared in `imports[]`
- [ ] Local mutable UI state uses `signal()` or `WritableSignal`
- [ ] Derived UI state uses `computed()`
- [ ] `toSignal()` is used only where it improves readability over `Observable` + `AsyncPipe`
- [ ] PrimeNG import style matches nearby components in the same feature

---

## 9. Pitfalls

**Do not turn repo conventions into false absolutes.**

- Standalone component authoring is the norm, but some files are explicit about `standalone: true` and others rely on newer Angular defaults
- Attribute selectors are valid in this repo for layout and infrastructure components
- PrimeNG imports are mixed between standalone classes and modules; follow the surrounding code
- Signals are common, but observables in the template are still acceptable when they are simpler

If a nearby feature already has a strong local pattern, follow that pattern unless you are intentionally normalizing the area as part of the same change.