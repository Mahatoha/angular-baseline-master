---
name: akita-store-triad
description: "Use when creating, reviewing, or modifying Akita state management in this project. Covers: Store + Query + StoreService triad, @StoreConfig, AbstractQuery wrapper, makeEnvironmentProviders registration, EntityStore, when to use a store vs direct service call."
argument-hint: "store name or domain entity (e.g. 'reference store', 'records state management')"
---

# Akita Store Triad

## When to Use
- Creating a new Akita store for a domain entity
- Reviewing existing store/query/service for convention drift
- Deciding between a store vs a direct service call vs a resolver
- Registering store providers via `makeEnvironmentProviders()`
- Extending an existing store with new state fields

---

## 1. Overview

This project uses `@datorama/akita` (NOT NgRx). Every stateful domain entity follows the **Store + Query + StoreService** triad pattern.

```
Store           ← holds state, extends Store<State> or EntityStore<State, Entity>
Query           ← reads state, extends AbstractQuery<State> (project wrapper)
StoreService    ← writes state, injects Store + DataService, returns Observable<void>
```

**Reference implementation**: `libs/shared/common/store/src/lib/reference/`

---

## 2. Store

Define a state interface and a store class decorated with `@StoreConfig`.

```ts
import { Injectable } from "@angular/core";
import { Store, StoreConfig } from "@datorama/akita";

export interface ReferenceState {
    categories: Array<ReferenceItem>;
    types: Array<RecordType>;
}

@Injectable()
@StoreConfig({ name: "referenceStore", resettable: true })
export class ReferenceStore extends Store<ReferenceState> {
    constructor() {
        super({});
    }
}
```

**Rules:**
- `@Injectable()` — no `providedIn`, registration is explicit via providers
- `@StoreConfig({ name: "...", resettable: true })` — unique name, resettable for cleanup
- State interface uses typed arrays and domain models from `@angular-baseline-master/domain`
- Constructor calls `super({})` or `super(createInitialState())`

---

## 3. Query

Extend `AbstractQuery<State>` — the project's wrapper around Akita's `Query`.

```ts
import { inject, Injectable } from "@angular/core";
import { AbstractQuery } from "@gestion-acte/utils";
import { Observable } from "rxjs";

import { ReferenceState, ReferenceStore } from "./reference.store";

@Injectable({ providedIn: "root" })
export class ReferenceQuery extends AbstractQuery<ReferenceState> {
    // Observable selectors for template binding
    public readonly types$: Observable<Array<RecordType>> = this.query.select((state) => state.types);
    public readonly categories$: Observable<Array<ReferenceItem>> = this.query.select((state) => state.categories);

    constructor() {
        super(inject(ReferenceStore));
    }

    // Sync getters for imperative access
    public get categories(): Array<ReferenceItem> {
        return this.query.getValue().categories;
    }

    public getCategoryByCode(code: string): ReferenceItem {
        const result = this.categories.find((item) => item.code === code);
        if (result === undefined) {
            throw new Error("category not found");
        }
        return result;
    }
}
```

**Rules:**
- Extend `AbstractQuery<State>` — NOT Akita's `Query` directly
- Use `this.query.select(...)` for observable selectors (returns `Observable<T>`)
- Use `this.query.getValue()` for sync snapshot access
- Inject store via `inject()` in constructor, pass to `super()`
- Suffix observable selectors with `$`

---

## 4. StoreService

Injects both the Store and a DataService. Fetches from API → updates store.

```ts
import { inject, Injectable } from "@angular/core";
import { ReferencesDataService } from "@angular-baseline-master/api-gateway";
import { mapToVoid } from "@angular-baseline-master/rxjs-operators";
import { Observable, tap } from "rxjs";

import { ReferenceStore } from "./reference.store";

@Injectable({ providedIn: "root" })
export class ReferenceStoreService {
    private readonly store: ReferenceStore = inject(ReferenceStore);
    private readonly dataService: ReferencesDataService = inject(ReferencesDataService);

    public fetch(): Observable<void> {
        return this.dataService.fetchReferences().pipe(
            tap((data) => {
                this.store.update({ categories: data.categories, types: data.types });
            }),
            mapToVoid()
        );
    }
}
```

**Rules:**
- Use `inject()` for DI — never constructor params
- Methods return `Observable<void>` — callers subscribe
- Use `this.store.update({...})` to patch state
- Use `mapToVoid()` from `@angular-baseline-master/rxjs-operators` to discard the response
- One StoreService per Store — do not mix multiple stores

---

## 5. Registration

Stores are provided via `makeEnvironmentProviders()` in a dedicated `*.provider.ts` file:

```ts
import { EnvironmentProviders, makeEnvironmentProviders } from "@angular/core";
import { ReferenceStore } from "./reference/reference.store";

export function provideCommonStore(): EnvironmentProviders {
    return makeEnvironmentProviders([ReferenceStore]);
}
```

The provider function is called in the app's `app.config.ts`:

```ts
provideCommonStore()
```

**Rules:**
- Group related Store + Query + StoreService in one `makeEnvironmentProviders()` call
- Export the `provide*()` function from the library's `index.ts`
- Call in `app.config.ts` or at route level depending on scope

---

## 6. When to Use a Store vs Alternatives

| Situation | Approach |
|-----------|----------|
| Data shared across multiple components in the same route tree | **Store** — triad pattern |
| Data needs caching, optimistic updates, or reactive UI | **Store** — triad pattern |
| An existing store already manages the entity | **Extend** the existing StoreService |
| Data consumed by a single component, fetched once | **Direct service call** (no store) |
| Data fetched on route entry, no reactivity needed | **Resolver** returning `Observable<void>` |
| KPI / aggregate for dashboard display | Dedicated `*Stats` store (single-state, not EntityStore) |

---

## 7. Barrel Export

Each store triad folder has an `index.ts` that re-exports public API:

```ts
export * from "./reference-store.service";
export * from "./reference.query";
// Store is NOT exported — only accessed via Query and StoreService
```

**Rule:** Do not export the Store class directly. Consumers interact through Query (read) and StoreService (write).

---

## Checklist

- [ ] State interface defined with typed fields from `@gestion-acte/domain`
- [ ] Store extends `Store<State>`, has `@StoreConfig` with unique name
- [ ] Query extends `AbstractQuery<State>`, uses `this.query.select()` and `this.query.getValue()`
- [ ] StoreService uses `inject()` for Store and DataService
- [ ] StoreService methods return `Observable<void>` with `mapToVoid()`
- [ ] Registration via `makeEnvironmentProviders()` in a provider file
- [ ] Barrel export exposes Query and StoreService, not Store
