---
name: feature-route-provider-guards
description: "Use when creating or modifying feature routes, lazy loading, route-level providers, guards, or resolvers in this project. Covers: route array export pattern, loadChildren lazy-loading, providers array scoping, class-based guards (canMatch, canActivate, canDeactivate), resolvers, CheckFormEditGuard, and ClearServiceGuard."
argument-hint: "feature name or routing concern (e.g. 'records routes', 'form edit guard', 'new feature routing')"
---

# Feature Routes, Providers & Guards

## When to Use
- Creating routes for a new feature library
- Adding or modifying route-level providers
- Implementing a guard (canActivate, canDeactivate, canMatch)
- Adding a resolver to prefetch data on route entry
- Reviewing route configuration for convention drift

---

## 1. Route Array Export

Every feature lib exports a typed routes array from `src/index.ts`:

```ts
import { Route } from "@angular/router";
import { DashboardComponent } from "./dashboard.component";

export const dashboardRoutes: Array<Route> = [
    { path: "", component: DashboardComponent },
];
```

The array is lazy-loaded from core routes:

```ts
{
    path: "dashboard",
    loadChildren: () => import("@features/agents/dashboard").then((m) => m.dashboardRoutes),
}
```

**Rules:**
- Export name convention: `<featureName>Routes` (camelCase)
- Type: `Array<Route>` — never `Routes` or untyped
- The `loadChildren` call uses the `@features/*` path alias

---

## 2. Route-Level Providers

Services are scoped to feature routes via the `providers` array — **not** global `providedIn: 'root'`:

```ts
export const recordsRoutes: Array<Route> = [
    {
        path: "",
        providers: [
            RecordsService,
            RecordResolver,
            RecordService,
            DialogService,
            DynamicDialogRef,
        ],
        children: [
            { path: "", component: RecordListComponent },
            {
                path: ":id",
                resolve: { fetchFull: RecordResolver },
                component: ViewRecordComponent,
            },
        ],
    },
];
```

**Rules:**
- Feature-scoped services go in `providers` on the parent route, not `providedIn: 'root'`
- Shared infrastructure services (DataServices, Queries) may remain `providedIn: 'root'`
- PrimeNG services (`DialogService`, `DynamicDialogRef`, `ConfirmationService`) are provided at route level
- InjectionToken + `useExisting` pattern for configuration tokens:

```ts
providers: [
    UsagerFormsConfigService,
    { provide: DELCARATION_FORMS_CONFIG, useExisting: UsagerFormsConfigService },
]
```

---

## 3. Guards

Guards are **class-based** `@Injectable()` using `inject()` for DI.

### canDeactivate — Unsaved Changes

The `CheckFormEditGuard` pattern shows a confirmation dialog when the user has unsaved form changes:

```ts
import { inject, Injectable } from "@angular/core";
import { DialogService, DynamicDialogRef } from "primeng/dynamicdialog";
import { Observable, of } from "rxjs";

@Injectable()
export class CheckFormEditGuard {
    private readonly formService = inject(RecordFormService);
    private readonly dialogService = inject(DialogService);

    private ref: DynamicDialogRef | null = null;

    public canDeactivate(): Observable<boolean> {
        if (this.formService.hasChanged()) {
            this.ref = this.dialogService.open(PreventCloseDialogComponent, {
                header: "ATTENTION, vous avez des modifications non enregistrées !",
                breakpoints: { "575px": "90vw" },
                modal: true,
            });
            return this.ref?.onClose as Observable<boolean>;
        }
        return of(true);
    }
}
```

### canActivate — Route Access Control

```ts
@Injectable()
export class UpdateRecordGuard {
    private readonly router = inject(Router);

    public canActivate(activatedRoute: ActivatedRouteSnapshot): UrlTree {
        // redirect logic based on route params
    }
}
```

### canMatch — App-Level Guards

App-level guards use `canMatch()` returning `Observable<boolean | UrlTree>`:

```ts
@Injectable({ providedIn: "root" })
export class AppHostGuard {
    public canMatch(): Observable<boolean | UrlTree> {
        // chains authentication → authorization
    }
}
```

### ClearServiceGuard — Cleanup on Route Exit

Resets services when leaving a route:

```ts
@Injectable()
export class ClearServiceGuard {
    private readonly service = inject(WorkflowEditionService);

    public canDeactivate(): boolean {
        this.service.clear();
        return true;
    }
}
```

### Registration in Routes

Guards are listed using `mapToCanDeactivate()` or `mapToCanActivate()`:

```ts
import { mapToCanActivate, mapToCanDeactivate } from "@angular/router";

{
    path: ":recordType",
    canDeactivate: mapToCanDeactivate([CheckFormEditGuard, ClearServiceGuard]),
    children: [{ path: "", component: WorkflowComponent }],
}
```

**Rules:**
- Guards are `@Injectable()` — not functional guards
- Provide guards in the route-level `providers` array
- Use `mapToCanActivate()` / `mapToCanDeactivate()` helpers

---

## 4. Resolvers

Resolvers are class-based, inject services, and return `Observable<void>`:

```ts
@Injectable()
export class WorkflowEditionResolver {
    private readonly service = inject(WorkflowEditionService);

    public resolve(route: ActivatedRouteSnapshot): Observable<void> {
        const id = route.paramMap.get("id");
        return this.service.loadById(id!);
    }
}
```

Registered in routes via `resolve`:

```ts
{
    path: ":id",
    resolve: { fetchFull: WorkflowEditionResolver },
    component: RecordComponent,
}
```

**Rules:**
- Return `Observable<void>` — the resolver populates a store or service, components read from there
- The resolve key name (e.g. `fetchFull`) is not consumed by the component — it's just a trigger

---

## 5. Nested Routes with Data

Use the `data` property for static route metadata (breadcrumb humanizers, feature flags):

```ts
{
    path: ":recordCategory",
    data: {
        recordCategory: { humanizer: "recordCategory" },
    },
    children: [
        { path: "", component: RecordTypeComponent },
        { path: ":recordType", data: { recordType: { humanizer: "recordType" } }, children: [...] },
    ],
}
```

This works with `paramsInheritanceStrategy: "always"` set in the app's router config.

---

## Checklist

- [ ] Feature exports `const <name>Routes: Array<Route>` from `index.ts`
- [ ] Lazy-loaded via `loadChildren` with `@features/*` alias
- [ ] Feature-scoped services in route-level `providers`
- [ ] Guards are class-based `@Injectable()` with `inject()` DI
- [ ] Guards provided at route level, registered via `mapToCanActivate`/`mapToCanDeactivate`
- [ ] Resolvers return `Observable<void>`, populate store/service
- [ ] InjectionTokens use `useExisting` pattern for config services
