# Shared Libraries — Agent Guidelines

Reusable libraries shared across features. Organized by scope under `libs/shared/`.

## Organization

| Path | Alias | Scope | Contents |
|------|-------|-------|----------|
| `shared/common/*` | `@angular-baseline-master/*` | `scope:common` | api-gateway, authentication, authorization, bootstrap, configuration, domain, features, rxjs-operators, store, theme, ui, utils |
| `shared/angular-host/*` | `@shared/angular-host/*` | `scope:angular-host` | configuration, domain, services-agent, services-usager, store, ui, utils |
| `shared/apis/*` | `@shared/apis/*` | `scope:common` | Auto-generated API clients — **DO NOT EDIT** |

## State Management — Akita (NOT NgRx)

Uses `@datorama/akita`. Every store follows the **Store + Query + StoreService** triad. See skill `akita-store-triad` for the full pattern, code examples, and registration via `makeEnvironmentProviders()`.

**Reference implementation**: `libs/shared/common/store/src/lib/reference/`

## API Gateway (`@angular-baseline-master/api-gateway`)

DataService classes wrap the generated API client:

```typescript
@Injectable({ providedIn: "root" })
export class RecordDataService {
  private readonly api = inject(GestionActesApi);

  getRecord(id: string): Observable<Record> {
    return this.api.invoke(getRecordById, { id }).pipe(map(dto => toDomain(dto)));
  }
}
```

- Always `@Injectable({ providedIn: 'root' })`
- Map DTOs from generated client to domain models
- Return `Observable<DomainModel>`

## Generated API Client (`@shared/apis/angular-baseline-master`)

Auto-generated from OpenAPI spec via `ng-openapi-gen`. See [tools/AGENTS.md](../tools/AGENTS.md).

- **Never edit manually** — regenerate with `npm run api-gen-angular-host`
- Contains: `GestionActesApi` (HTTP client), function files (`fn/`), model interfaces (`models/`)
- Excluded from SonarQube analysis

## Domain Models (`@angular-baseline-master/domain`)

Pure TypeScript interfaces — no Angular dependencies:

```typescript
export interface Record { id: string; category: Category; type: RecordType; ... }
```

## Shared UI (`@angular-baseline-master/ui`)

| Component/Directive | Purpose |
|--------------------|---------|
| `ControlErrorsDirective` | Auto-attaches to `[formControl]`, shows `ErrorMessageComponent` when dirty+invalid |
| `GestionActeValidators` | Custom validators with `{ priority: number }` for ordered error display |
| `LoadingActionPanelComponent` | Loading overlay for panels |
| `LoaderComponent` | Spinner component |
| `FixedPanelComponent` | Fixed-position panel layout |
| `JoinPipe`, `EllipsisPipe` | Text formatting pipes |

## Forms (`@angular-baseline-master/ui` + `@angular-baseline-master/utils`)

- **Reactive forms only** — typed `FormGroup<MyForm>` with explicit interface
- **`ControlValueAccessor`** pattern for complex form controls (address, organisme)
  - Register via `NG_VALUE_ACCESSOR` + `NG_VALIDATORS` with `forwardRef()`
- **`GestionActeValidators`** — extends `ARegionSudValidators`:
  - `required()`, `min()`, `max()`, `minLength()`, `maxLength()`, `email()` — all with optional priority
  - Errors carry `{ priority: number }` for ordered display by `ControlErrorsDirective`
- **`applyMinMaxValidation()`** — utility for cross-validating min/max control pairs
- **Regex validators**: `CODE_POSTALE = /^\d{5}$/`, `REFERENCE_CADASTRALE`
- **Pitfall**: never call `form.updateValueAndValidity()` inside `valueChanges` — use `{ emitEvent: false }`

## Custom RxJS Operators (`@angular-baseline-master/rxjs-operators`)

| Operator | Purpose |
|----------|---------|
| `mapToVoid()` | Maps emission to `void` (used by StoreServices) |
| `notifyState()` | Tracks loading/error state for `ActionStateService` |
| `filterUndefined()` | Filters out `undefined` emissions |
| `filterUndefinedAndNull()` | Filters out `undefined` and `null` |
| `distinctUntilChangedJson()` | Deep equality check via JSON stringify |
| `catchFrontEndError()` | Centralized error handling |
| `mapArray()` | Maps each array element |

## Utils (`@angular-baseline-master/utils`)

- `ActionStateService` — global loading/error state tracking
- `AbstractQuery<S>` / `AbstractEntityQuery<S>` — Akita query base classes
- Date utilities, hash functions (`stringToHashCode`), formatting helpers
