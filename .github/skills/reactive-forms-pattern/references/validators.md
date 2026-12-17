# Validators Reference

## `GestionActeValidators` API

All validators return `ValidationErrors` with an optional `priority` field. Lower number = higher priority = shown first.

**Source:** [libs/shared/common/ui/src/lib/forms/validations/gestion-acte.validators.ts](../../../../libs/shared/common/ui/src/lib/forms/validations/gestion-acte.validators.ts)

### `required`

```ts
GestionActeValidators.required
```

- Returns `{ required: { priority: 1 } }` — always highest priority
- Treats as invalid: `null`, `undefined`, empty string (after trim), empty array, empty object, `NaN` Date
- Use in place of Angular's `Validators.required`

### `min` / `max`

```ts
GestionActeValidators.min(minValue: number, strict?: boolean, priority?: MessagePriority)
GestionActeValidators.max(maxValue: number, strict?: boolean, priority?: MessagePriority)
```

- Default `strict: false` → `>=` / `<=`
- `strict: true` → `>` / `<`
- Optional `priority` to order against other errors on the same control
- Returns: `{ min: { minimumValue, priority? } }` / `{ max: { maximumValue, priority? } }`

### `minLength` / `maxLength`

```ts
GestionActeValidators.minLength(minLength: number, priority?: MessagePriority)
GestionActeValidators.maxLength(maxLength: number, priority?: MessagePriority)
```

- Trims the string value before checking length
- Returns: `{ minLength: { requiredLength, actualLength, priority? } }` / `{ maxLength: { ... } }`
- Error keys are **camelCase** (`minLength` / `maxLength`), not lowercase

### `email`

```ts
GestionActeValidators.email(priority?: MessagePriority)
```

- Returns: `{ email: { priority? } }`

### `customErrorValidator`

```ts
GestionActeValidators.customErrorValidator(validator: ValidatorFn, customError: ValidationErrors)
```

- Wraps an existing validator and replaces its error output with a custom `ValidationErrors` object
- Returns `customError` if the inner validator fails, `null` otherwise

---

## Priority-Based Error Display

`ErrorMessagesPipe` picks the **single** error with the lowest `priority` number to display. Errors without a `priority` are treated as `Infinity` (shown last).

```ts
// error-message.pipe.ts
private getPrioritizedMessageKey(validationsErrors: ValidationErrors): string {
    return Object.keys(validationsErrors).sort((a, b) => {
        const aPriority = validationsErrors[a].priority ?? Number.POSITIVE_INFINITY;
        const bPriority = validationsErrors[b].priority ?? Number.POSITIVE_INFINITY;
        return aPriority - bPriority;
    })[0] ?? "";
}
```

**Practical ordering example:**
```ts
formControl([
    GestionActeValidators.required,          // priority 1 — shown if empty
    GestionActeValidators.min(0, false, 2),  // priority 2 — shown if < 0 but not empty
    GestionActeValidators.max(100, false, 3) // priority 3 — shown last
])
```

---

## Default Error Messages

Defined in [error-message.const.ts](../../../../libs/shared/common/ui/src/lib/forms/validations/error-message/error-message.const.ts) and injectable via `ERROR_MESSAGES` token:

| Error key | Default message |
|-----------|----------------|
| `required` | "Champ obligatoire." |
| `email` | "L'adresse e-mail est invalide." |
| `min` | "La valeur du champ doit être supérieure à {minimumValue}." |
| `max` | "La valeur du champ doit être inférieure à {maximumValue}." |
| `minLength` | "La longueur du champ doit être supérieure ou égale à {requiredLength} caractères." |
| `maxLength` | "La longueur du champ doit être inférieure ou égale à {requiredLength} caractères." |

---

## Overriding Messages Per Control

Pass a `customErrMessages` signal input to override messages on a single control:

```ts
// In the template
<input pInputText formControlName="siret" [customErrMessages]="siretMessages" />

// In the component class
protected readonly siretMessages: ErrorMessages = {
    pattern:  () => "Le SIRET doit contenir 14 chiffres.",
    minlength: () => "Le SIRET est trop court.",
};
```

`ErrorMessages` type: `Partial<Record<string, (params: unknown) => string>>`

---

## `ControlErrorsDirective` Behaviour

**Source:** [libs/shared/common/ui/src/lib/forms/validations/control-errors.directive.ts](../../../../libs/shared/common/ui/src/lib/forms/validations/control-errors.directive.ts)

- Selector: `[formControl], [formControlName]` — auto-applied to every bound control
- Lazily creates/destroys `ErrorMessageComponent` next to the input in the DOM
- Shows error only when: `control.dirty === true && control.errors != null`
- Adds `gestion-acte-error-message-container` CSS class to the host element for layout
- Must import `ControlErrorsModule` (legacy NgModule) in the component's `imports` array

---

## Cross-Field Validators

Applied at the `FormArray` or `FormGroup` level, not on individual controls:

```ts
// Uniqueness validator on FormArray
this.form = this.fb.group({
    donations: this.fb.array<FormGroup<DonationForm>>(
        [],
        [Validators.required, donateurDonatairePairsAreUniqueValidator()]
    ),
});

export function donateurDonatairePairsAreUniqueValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const seen = new Set<string>();
        for (const { donateur, donataire } of control.value) {
            const key = `${donateur}::${donataire}`;
            if (seen.has(key)) return { duplicatedDonateurDonatairePair: true };
            seen.add(key);
        }
        return null;
    };
}
```

---

## `applyMinMaxValidation` Utility

**Source:** [libs/shared/common/ui/src/lib/forms/validations/validation-utils.ts](../../../../libs/shared/common/ui/src/lib/forms/validations/validation-utils.ts)

Keeps two numeric controls mutually constrained: the `min` control's maximum is capped at the current `max` control value, and vice-versa.

```ts
applyMinMaxValidation(
    minControl: FormControl<number | null>,
    maxControl: FormControl<number | null>,
    dispose$: Observable<void>,   // e.g. takeUntilDestroyed()
    strict?: boolean              // default false
): void
```
