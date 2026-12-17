---
description: "Use when creating, reviewing, or modifying Akita stores, queries, or store services. Enforces the Store + Query + StoreService triad pattern."
applyTo: "**/*store*.ts, **/*query*.ts, **/*store-service*.ts"
---

# Store Rules

- Uses `@datorama/akita` — NOT NgRx
- Store: `@Injectable()`, `@StoreConfig({ name: "...", resettable: true })`, extends `Store<State>`
- Query: extends `AbstractQuery<State>` (from `@angular-baseline-master/utils`), inject store via `inject()` in constructor
- StoreService: uses `inject()` for Store + DataService, methods return `Observable<void>` with `mapToVoid()`
- Register via `makeEnvironmentProviders()` in a `*.provider.ts` file
- Do not export Store class directly — consumers use Query (read) and StoreService (write)
- See skill `akita-store-triad` for full patterns
