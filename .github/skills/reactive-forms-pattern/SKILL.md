---
name: reactive-forms-pattern
description: "Use when creating, reviewing, or modifying Angular reactive forms in this project. Covers: typed FormGroup interface, shared validators with priority-based error display, ControlErrorsDirective auto-error rendering, conditional and cross-field validators, FormArray, getRawValue for disabled controls, and the RecordFormLayout/AbstractRecordForm base class hierarchy (ControlValueAccessor pattern)."
argument-hint: "form name or feature area (e.g. 'donnees-societe form')"
---

# Reactive Forms Pattern

## When to Use
- Creating a new form component (standalone or layout-level)
- Reviewing form validation logic
- Adding conditional or cross-field validators
- Implementing a form component that integrates into the CVA (ControlValueAccessor) record form hierarchy
- Debugging error display issues

---

## 1. Component Setup

All form components are **standalone** with `ChangeDetectionStrategy.OnPush`. `FormBuilder` is injected via `inject()` and the typed `FormGroup` is built in the constructor.

```ts
interface MyForm {
    field1: FormControl<string | null>;
    field2: FormControl<Date | null>;
}

@Component({
    selector: "gaa-my-form",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule, ControlErrorsModule, /* PrimeNG components */],
})
export class MyFormComponent {
    private readonly fb = inject(FormBuilder);
    public readonly form: FormGroup<MyForm>;

    constructor() {
        this.form = this.fb.group<MyForm>({
            field1: [null, [GestionActeValidators.required]],
            field2: [null, [GestionActeValidators.required]],
        });
    }
}
```

**Rules:**
- Define a typed `interface` for the form shape — never use untyped `FormGroup`
- Use `inject()` — never constructor injection
- Build the form in `constructor()`, not `ngOnInit()`

---

## 2. Template Binding

```html
<form [formGroup]="form">
    <input pInputText formControlName="field1" />
    <p-datepicker formControlName="field2" [maxDate]="today" />
</form>
```

**Child component receiving a `FormGroup` as signal input:**
```ts
// parent
<ga-child [formGroup]="form" />

// child
public readonly formGroup = input.required<FormGroup<MySubForm>>();
```

```html
<!-- child template -->
<div [formGroup]="formGroup()">
    <input pInputText formControlName="subField" />
</div>
```

---

## 3. Validators

Always use `GestionActeValidators` instead of Angular's built-in `Validators` where an equivalent exists.  
See [→ Validators reference](./references/validators.md) for the full API, priority system, and error message customisation.

**Quick reference:**

| Validator | Usage |
|-----------|-------|
| `GestionActeValidators.required` | Replaces `Validators.required`; strips whitespace, handles empty arrays/objects |
| `GestionActeValidators.min(n)` | Non-strict `>=`; `min(n, true)` for strict `>` |
| `GestionActeValidators.max(n)` | Non-strict `<=`; `max(n, true)` for strict `<` |
| `GestionActeValidators.minLength(n)` | Trims before checking |
| `GestionActeValidators.maxLength(n)` | Trims before checking |
| `GestionActeValidators.email()` | Email format |

**Cross-field validator (on `FormArray`):**
```ts
this.form = this.fb.group({
    items: this.fb.array<FormGroup<ItemForm>>([], [Validators.required, myPairsUniqueValidator()]),
});
```

**Paired min/max utility:**
```ts
import { applyMinMaxValidation } from '@gestion-acte/ui';

applyMinMaxValidation(this.form.controls.montantMin, this.form.controls.montantMax, destroy$);
```

---

## 4. Error Display

`ControlErrorsModule` must be imported in the component. The `ControlErrorsDirective` auto-applies to every `[formControl]` and `[formControlName]` — **no extra markup needed**. Errors appear only when the control is **dirty and invalid**.

```ts
imports: [ReactiveFormsModule, ControlErrorsModule]
```

**Override messages for a single control:**
```html
<input pInputText formControlName="code" [customErrMessages]="codeErrors" />
```
```ts
protected readonly codeErrors: ErrorMessages = {
    pattern: () => "Le code doit contenir 5 chiffres.",
};
```

The pipe selects the error with the **lowest `priority` number**. `required` always has `priority: 1` and is shown first.

---

## 5. Conditional Validators

Toggle validators based on business logic. Always call `updateValueAndValidity()` after mutating validators.

```ts
public toggleSection(enabled: boolean): void {
    const ctrl = this.form.controls.montant;
    if (enabled) {
        ctrl.setValidators([GestionActeValidators.required, GestionActeValidators.min(0)]);
    } else {
        ctrl.clearValidators();
        ctrl.setValue(null);
    }
    ctrl.updateValueAndValidity();  // on the control, NOT on the FormGroup
}
```

**Driven by `InputSignal` / type config:**
```ts
constructor() {
    this.form = /* ... */;
    effect(() => {
        this.addValidators(this.recordType());
    });
}

private addValidators(recordType: RecordType | null): void {
    const ctrl = this.form.controls.amount;
    if (recordType?.hasAmount) {
        ctrl.setValidators(GestionActeValidators.required);
    } else {
        ctrl.clearValidators();
    }
    ctrl.updateValueAndValidity({ emitEvent: false });
}
```

---

## 6. Value Access and Submission

```ts
// Normal value (excludes disabled controls)
const value = this.form.value;

// Includes disabled controls
const rawValue = this.form.getRawValue();
const fieldValue = this.form.controls.myField.getRawValue();

// Patch from external data (in writeValue)
this.form.patchValue({ field1: data.field1, field2: data.field2 });

// Reset a control programmatically
this.form.controls.field1.setValue(null);

// Emit value changes up the CVA chain (in ngAfterContentInit)
this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
    this.onChange(this.form.getRawValue());
});
```

---

## 7. Base Classes (Record Form Hierarchy)

For forms that are part of a multi-section record workflow, extend the appropriate base class instead of building standalone. See [→ Base classes reference](./references/base-classes.md).

| Scenario | Extend |
|----------|--------|
| Leaf layout form (one section of a record) | `RecordFormLayout` |
| Feature that composes multiple layouts | `RecordFormsFeature` |
| General reusable form component with CVA | `AbstractRecordForm` (directly) |

---

## 8. Critical Pitfall — `valueChanges` Recursion

**NEVER** call `form.updateValueAndValidity()` (default `emitEvent: true`) inside a `valueChanges` subscription. This causes infinite recursion and a stack overflow.

```ts
// ❌ WRONG — causes infinite recursion
this.form.valueChanges.subscribe(() => {
    this.form.updateValueAndValidity();
});

// ✓ CORRECT — use emitEvent: false on the control, not the form
this.form.valueChanges.subscribe(() => {
    this.form.controls.dependentField.updateValueAndValidity({ emitEvent: false });
});
```

---

## Checklist

- [ ] Typed `interface` defined for the `FormGroup`
- [ ] `FormBuilder` via `inject()`, form built in constructor
- [ ] `GestionActeValidators` used (not Angular's built-ins)
- [ ] `ControlErrorsModule` imported — no manual error markup needed
- [ ] Conditional validators use `ctrl.updateValueAndValidity()` (not `form`)
- [ ] `valueChanges` subscriptions do NOT call `form.updateValueAndValidity()` with `emitEvent: true`
- [ ] Disabled control values read via `getRawValue()`
- [ ] `ChangeDetectionStrategy.OnPush` on the component
