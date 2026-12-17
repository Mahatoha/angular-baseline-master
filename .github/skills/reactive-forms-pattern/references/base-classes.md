# Base Classes Reference

## Class Hierarchy

```
AbstractRecordForm  (Directive, ControlValueAccessor)
    ├── RecordFormLayout     (abstract — leaf layout sections)
    └── RecordFormsFeature   (abstract — top-level feature composer)
```

**Sources:**
- [libs/shared/common/features/src/lib/record-forms/models/abstract-record-form.model.ts](../../../../libs/shared/common/features/src/lib/record-forms/models/abstract-record-form.model.ts)
- [libs/shared/common/features/src/lib/record-forms/models/record-form-layout.model.ts](../../../../libs/shared/common/features/src/lib/record-forms/models/record-form-layout.model.ts)
- [libs/shared/common/features/src/lib/record-forms/models/record-forms-feature.model.ts](../../../../libs/shared/common/features/src/lib/record-forms/models/record-forms-feature.model.ts)

---

## `AbstractRecordForm`

Root directive that implements Angular's `ControlValueAccessor` interface, enabling any subclass to act as a form control inside a parent form. Uses `FormGroupValueAccessorDirective` as a host directive.

**What it provides:**
- `onChange` / `onTouched` callbacks (registered via CVA)
- `refQuery: ReferenceQuery` injected (access to reference data)
- Abstract interface: `writeValue()`, `setDisabledState()`, `validate()`
- `validate()` returns `boolean | { invalid: boolean }` — NOT `ValidationErrors | null`

**Registration in providers:**
```ts
providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MyComponent), multi: true },
]
```

---

## `RecordFormLayout`

Extend this for a **leaf layout component** — a form that represents one section of a record workflow (e.g. `IdentitySectionComponent`, `DetailsSectionComponent`).

**What it adds over `AbstractRecordForm`:**
- `fb: FormBuilder` injected
- `record: Record` — current record value (set via `writeValue`)
- `edit: InputSignal<boolean>` — controls disabled state
- Abstract `form: FormGroup` — subclass must define the typed form

**Typical implementation:**
```ts
@Component({
    selector: "ga-record-details",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule, ControlErrorsModule, /* OpenNG UI */],
    providers: [
        { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DonneesCommunesComponent), multi: true },
    ],
})
export class DetailsSectionComponent extends RecordFormLayout implements AfterContentInit {
    public override form: FormGroup<DetailsSectionForm>;

    constructor() {
        super();
        this.form = this.fb.group({
            createdAt: [null as unknown as Date, GestionActeValidators.required],
            referenceNumber: [null as string | null, GestionActeValidators.required],
        });
    }

    public ngAfterContentInit(): void {
        this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.onChange({
                ...this.record,
                createdAt: this.form.controls.createdAt.value ?? new Date(),
            });
        });
    }

    public override writeValue(record: Partial<Record>): void {
        this.record = record as Record;
        this.form.patchValue({
            createdAt: record.createdAt,
            referenceNumber: record.referenceNumber ?? null,
        });
    }

    public override validate(): boolean | { invalid: boolean } {
        return this.form.invalid && { invalid: true };
    }
}
```

**Rules:**
- Wire `valueChanges → onChange()` in `ngAfterContentInit` (not `ngOnInit`)
- `writeValue()` must call `this.form.patchValue()` — never `setValue()` (partial data is common)
- `validate()` returns `false` when valid, `{ invalid: true }` when invalid
- Use `takeUntilDestroyed()` for subscription cleanup

---

## `RecordFormsFeature`

Extend this for a **feature component** that composes multiple layout components into a single record form.

**What it adds:**
- `cdr: ChangeDetectorRef` — injected for manual change detection
- `recordControl: FormControl<Partial<Record>>` — the root control
- `validateRecord: OutputEmitterRef` — emits when user submits
- `disabled: InputSignalWithTransform<void, boolean>` — calls `setDisabledState` on input change
- `forms: Array<RecordForm>` — registry of child form instances

**Typical usage:**
```ts
public onValidate(): void {
    this.validateRecord.emit(this.recordControl.value);
}
```

---

## `FormGroupValueAccessorDirective`

**Source:** [libs/shared/common/ui/src/lib/forms/directives/form-group-value-accessor.directive.ts](../../../../libs/shared/common/ui/src/lib/forms/directives/form-group-value-accessor.directive.ts)

Extends Angular's `FormControlDirective` to allow a composite form sub-component to accept a `FormControl` input directly (rather than being embedded in a `[formGroup]` via `formControlName`).

Use this when a **reusable sub-form** needs to work both as a standalone `[formControl]` binding and inside a `ReactiveFormsModule` form structure.

```ts
// Applied as a hostDirective
@Component({
    hostDirectives: [FormGroupValueAccessorDirective],
    // ...
})
```

---

## When NOT to Use the Base Classes

For forms that are **not** part of a multi-section record workflow (e.g. search filters, export dialogs, admin configuration), build a plain standalone component — do not extend the base classes. Use `inject(FormBuilder)` directly and handle submission via an `OutputEmitterRef` or service call.

**Example:** [libs/features/agents/administration/src/lib/exports/exports.component.ts](../../../../libs/features/agents/administration/src/lib/exports/exports.component.ts)
