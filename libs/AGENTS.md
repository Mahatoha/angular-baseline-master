# Libs — Agent Guidelines

~40 libraries organized by scope and type. Each lib has a `project.json`, `tsconfig.json`, and `src/index.ts` barrel export.

## Organization

```
libs/
  core/           # Shell services loaded at application startup
    angular-host/ # @core — angular-host shell routes and layout
  features/       # Lazy-loaded feature modules
    angular-host/ # angular-host feature modules
    common/       # Features shared by consuming apps
  shared/         # Reusable libraries
    common/       # Shared platform libraries for applications
    angular-host/ # angular-host-specific shared libraries
    apis/         # Auto-generated API clients — DO NOT EDIT
```

See [features/AGENTS.md](features/AGENTS.md) and [shared/AGENTS.md](shared/AGENTS.md) for details.

## Scope Tags

Every lib is tagged in its `project.json`. These tags enforce module boundary rules via ESLint.

| Tag | Meaning | Can depend on |
|-----|---------|---------------|
| `scope:angular-host` | Current app-specific | `scope:angular-host`, `scope:common` |
| `scope:common` | Shared platform for applications | `scope:common` only |
| `scope:shared` | Generic shared | NOT `scope:core` |

## Type Tags (Layered Architecture)

Each lib has a `type:*` tag enforcing dependency direction. Upper layers can import lower layers, never the reverse. See skill `nx-boundary-audit` for auditing and fixing boundary violations.

```
type:feature → type:ui → type:state-management → type:domain → type:data-access → type:utilities
```

## Core Libraries

Core libs provide the app shell and are loaded once at startup via the root route's `loadChildren`.

### `@core` — Application Shell

- `AppRootComponent` as the shell with route-level providers
- `RoutingMenuService` extends `ARoutingMenuService` with static `getRoutes()` returning lazy-loaded feature routes
- Layout component — header + sidebar layout
- Provides: `ConfirmationService`, `MessageService`, translation, error service

### `@core` — Additional Route Patterns

- Shell patterns can include breadcrumb, footer, humanizer, and status info config
- Additional context and protection guards can be registered when required
- Child routes can be nested according to the application workflow

## Creating a New Library

Use Nx generators:

```bash
npx nx generate @nx/angular:library --name=my-lib --directory=libs/shared/common/my-lib --tags="scope:common,type:ui"
```

Every library must:
1. Have correct `scope:*` and `type:*` tags in `project.json`
2. Export public API from `src/index.ts`
3. Have a path alias in [tsconfig.base.json](../tsconfig.base.json)
4. Follow the selector prefix for its scope (`abm-` for `scope:common`, `agh-` for `scope:angular-host`)
