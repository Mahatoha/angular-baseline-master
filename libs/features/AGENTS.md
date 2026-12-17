# Features — Agent Guidelines

Each feature is an Nx library under `libs/features/{agents|usagers|common}/{feature-name}/`. Features are lazy-loaded and self-contained.

## Feature Library Pattern

Every feature lib exports a routes array from `src/index.ts`. Features are lazy-loaded from core routes. See skill `feature-route-provider-guards` for full patterns including route-level providers, guards, and resolvers.

```typescript
export const dashboardRoutes: Array<Route> = [
  { path: "", component: DashboardComponent }
];
```

## Component Conventions

See skill `angular-component` for standalone component boilerplate, `OnPush`, `inject()`, selectors, and OpenNG UI imports.

See skill `primeng-mapping` for OpenNG UI component selection and import paths.

## File Structure

```
libs/features/agents/dashboard/
  src/
    index.ts                        # exports dashboardRoutes
    lib/
      dashboard.component.ts
      dashboard.component.html
      dashboard.component.scss
      dashboard.component.spec.ts
      components/                   # sub-components
      models/                       # view models
      services/                     # feature-scoped services
```

## Reference Implementations

- **Simple feature**: `libs/features/agents/dashboard/` — single component, minimal routes
- **Medium feature**: `libs/features/angular-host/records/` — nested routes, resolvers, scoped services
- **Complex feature**: `libs/features/angular-host/record-workflow/` — deep routing, guards, form services, signals, dynamic dialogs

## Testing

- Jest with `jest-preset-angular`
- AAA pattern with comments (`// Arrange`, `// Act`, `// Assert`)
- Test host pattern for component inputs/outputs
- Mock services via `{ provide: Service, useValue: mockObj }` in `TestBed`
- `jest.fn()` for mocks, `jest.spyOn()` for per-test behavior
- `fakeAsync()` + `tick()` for async, `RouterTestingHarness` for navigation
- Specs co-located with source: `my-component.component.spec.ts`
