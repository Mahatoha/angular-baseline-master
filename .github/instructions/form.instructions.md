---
description: "Use when creating, reviewing, or modifying Angular reactive forms. Enforces typed FormGroup, GestionActeValidators, and ControlErrorsModule patterns."
applyTo: "**/*form*.component.ts, **/*form*.component.html"
---

# Form Rules

- Define a typed `interface` for the FormGroup shape — never use untyped `FormGroup`
- Use `inject()` for `FormBuilder` — build the form in `constructor()`, not `ngOnInit()`
- Use `GestionActeValidators` (not Angular built-ins) — they support priority-based error display
- Import `ControlErrorsModule` — it auto-attaches error display, no manual error markup needed
- **CRITICAL**: never call `form.updateValueAndValidity()` with default `emitEvent` inside a `valueChanges` subscription — use `control.updateValueAndValidity({ emitEvent: false })` on the specific control instead
- Read disabled controls via `getRawValue()`, not `.value`
- Conditional validators: use `ctrl.setValidators()` / `ctrl.clearValidators()` + `ctrl.updateValueAndValidity()` on the control, NOT the FormGroup
- See skill `reactive-forms-pattern` for full patterns, base classes, and validators reference
