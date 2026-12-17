---
description: "Use when creating, reviewing, or modifying Angular components. Enforces OnPush, inject(), standalone, and selector prefix conventions."
applyTo: "**/*.component.ts"
---

# Component Rules

- `changeDetection: ChangeDetectionStrategy.OnPush` — always
- Use `inject()` for DI — never constructor parameter injection
- Standalone components — no NgModules
- **All variables must have an explicit type** — do not rely on type inference
- Use `InputSignal<T>` as the type annotation for `input()` / `input.required()`, and `OutputEmitterRef<T>` for `output()`
- When using Angular lifecycle hooks (`ngOnInit`, `ngOnDestroy`, etc.), the class **must `implements`** the corresponding interface (`OnInit`, `OnDestroy`, etc.)
- Selector prefix by scope:
  - `abm-` for `libs/shared/common/**` and common UI
  - `agh-` for the `angular-host` app and its libs (`app/**`, `libs/core/**`, `libs/features/angular-host/**`, `libs/shared/angular-host/**`)
- `signal()` / `computed()` for local state; `toSignal()` for observable interop
- OpenNG UI imports go in the `imports[]` array — import from `@openng/optimus-ui/<component>`
- **Date parsing**: use `fromDateString()` / `toDateString()` from `@angular-baseline-master/utils` — never `new Date(dateString)`
- **State management**: prefer service + signals for simple use cases. Only use Akita (Store+Query+StoreService) for complex state; always ask the user for confirmation before choosing Akita
- **Run prettier** on all generated files before finishing
- See skill `angular-component` for full patterns and archetypes
