# Angular Baseline Master — Monorepo Guidelines

Angular monorepo with a shared library foundation `angular-baseline-master` and one current Angular application: **angular-host**.

See [README.md](README.md) for detailed architecture documentation (in French).

## Commands

| Task | Command |
|------|---------|
| Serve angular-host | `npm start` |
| Build angular-host | `npm run build` |
| Test all (with coverage) | `npm test` |
| Test single project | `npx nx test <project-name>` |
| Lint all | `npm run lint` |
| Lint single project | `npx nx lint <project-name>` |
| E2E angular-host | No E2E target is currently configured |
| Generate API client | `npm run api-gen-angular-host` |

## Monorepo Structure

```
app/                         # angular-host application (prefix: agh, port 4200)
libs/
  core/                     # Singleton services loaded at app startup
  features/                 # Lazy-loaded feature modules per app
  shared/
    common/                 # Shared foundation for applications (scope:common)
    angular-host/           # angular-host-specific shared libs (scope:angular-host)
    apis/                   # Auto-generated API clients — DO NOT EDIT
tools/generators/           # Custom Nx generators (OpenAPI client)
```

See [app/AGENTS.md](app/AGENTS.md), [libs/AGENTS.md](libs/AGENTS.md), [tools/AGENTS.md](tools/AGENTS.md) for details.

## Module Boundary Rules

Enforced via `@nx/enforce-module-boundaries` in [eslint.config.mjs](eslint.config.mjs).

**Scope constraints** — apps can only import libs matching their scope:

| Source | Allowed dependencies |
|--------|---------------------|
| `scope:angular-host` | `scope:angular-host`, `scope:common` |
| `scope:common` | `scope:common` only |

**Type constraints** — layered architecture, each layer can only depend on layers below:

```
feature → ui → state-management → domain → data-access → utilities
```

## Key Conventions

- **Standalone components**, `OnPush`, `inject()` — see skill `angular-component`
- **Akita** for state management (NOT NgRx) — see skill `akita-store-triad`
- **Reactive forms** with `GestionActeValidators` — see skill `reactive-forms-pattern`
- **OpenNG UI** — see the UI mapping skill in `.github/skills/primeng-mapping/`
- **Lazy-loaded features** with route-level providers — see skill `feature-route-provider-guards`
- **SCSS 3-tier hierarchy** — see skill `scss-styling-architecture`
- **Nx module boundaries** enforced by scope + type tags — see skill `nx-boundary-audit`

### Component Selector Prefixes

| Scope | Prefix | Example |
|-------|--------|---------|
| Shared/common | `abm-` | `abm-splash-screen` |
| angular-host | `agh-` | `agh-app-host` |

### Path Aliases (from [tsconfig.base.json](tsconfig.base.json))

| Alias | Maps to |
|-------|---------|
| `@core` | `libs/core/src/index.ts` |
| `@features/*` | `libs/features/*/src/index.ts` |
| `@angular-baseline-master/*` | `libs/shared/common/*/src/index.ts` |
| `@shared/angular-host/*` | `libs/shared/angular-host/*/src/index.ts` |
| `@shared/apis/*` | `libs/shared/apis/*/src/index.ts` |

## Agents Reference

Custom agents are defined under [.github/agents/](.github/agents/). Each agent is a specialized workflow with its own tool set.

| Agent | When to use |
|-------|-------------|
| `Feature Plan` | Planning a new feature from a Stitch prototype or written spec. Produces a comprehensive design document (functional decomposition, Nx architecture, data modeling, service design, state management, UI integration). Read-only — does not write code. Hands off to `Feature Implementation` |
| `Feature Implementation` | Implementing a feature from a design document produced by `Feature Plan`. Scaffolds components, wires state, sets up routes, applies styles |
| `Code Review` | Reviewing code changes for bugs, security, performance, accessibility, and architecture issues. Read-only — produces a scored French-language report |

## Skills Reference

Detailed patterns and procedures are documented in skills under [.github/skills/](.github/skills/). Each skill is loaded on demand by Copilot when relevant.

| Skill | When to use |
|-------|-------------|
| `angular-component` | Creating, reviewing, or modifying Angular components (OnPush, inject, selectors, signals) |
| `reactive-forms-pattern` | Reactive forms: typed FormGroup, GestionActeValidators, ControlErrorsDirective, CVA hierarchy |
| `akita-store-triad` | State management: Store + Query + StoreService triad, makeEnvironmentProviders |
| `feature-route-provider-guards` | Feature routes: lazy loading, route-level providers, guards, resolvers |
| `primeng-mapping` | Mapping UI patterns to OpenNG UI components and imports |
| `scss-styling-architecture` | SCSS: 3-tier hierarchy, CSS custom properties, layout classes, OpenNG UI theme |
| `nx-boundary-audit` | Auditing and fixing Nx module boundary violations (scope + type tags) |
| `api-endpoint-discovery` | Binding UI fields to backend endpoints via generated API client |
| `stitch-html-parsing` | Parsing Stitch (Google) HTML prototypes into Angular implementation briefs |
| `accessibility-best-practices` | WCAG 2.2 AA review, semantic HTML, ARIA, keyboard, focus, contrast |
| `chartjs-expert` | Chart.js v4.5.1: chart-type selection, dataset modeling, options, plugins, performance, a11y, debugging |
| `code-review-checklist` | Code review: 5-dimension checklist (sécurité, performance, accessibilité, architecture, autres soucis), scoring, report template |
| `gestion-acte-task-router` | Meta-skill: routes your task to the right skill(s) |

## CI/CD

- **Azure Pipelines** → build → test → SonarQube → Trivy scan → deploy to Azure Static Web Apps
- **GitVersion** with conventional commits: `feat` → minor, `fix`/`perf` → patch, `BREAKING CHANGE` → major
- **Runtime config** via `app-config.json` tokenized at deploy time (not build-time env files)
- **SonarQube** excludes `libs/shared/apis/**` (generated code)

## Known Pitfalls

- **Form `valueChanges` recursion**: never call `form.updateValueAndValidity()` with default `emitEvent` inside a `valueChanges` subscription. Use `control.updateValueAndValidity({ emitEvent: false })` instead
- **Generated API client**: files under `libs/shared/apis/` are auto-generated — regenerate with `npm run api-gen-angular-host`, never edit manually
- **Bundle budgets**: initial bundle warning at 500KB, error at 1MB; component styles warning at 4KB, error at 8KB
