# App — Agent Guidelines

One standalone Angular application, `angular-host`, in a monorepo with a shared library foundation. No NgModules — fully standalone bootstrap.

## Applications

| App | Prefix | Port | Scope | Auth |
|-----|--------|------|-------|------|
| `angular-host` | `agh` | 4200 | `scope:angular-host` | Runtime-configured OAuth |

## Bootstrap Flow

```
main.ts
  → AppConfigInitService.buildAppConfig<AppConfig>()   // fetch runtime config
  → bootstrapApplication(AppHostComponent, buildApplicationConfig(appConfig))
```

### `app.config.ts` — `buildApplicationConfig()` provides:

- `provideRouter()` with `withComponentInputBinding()`, `paramsInheritanceStrategy: "always"`
- `provideHttpClient(withInterceptorsFromDi())`
- `provideAnimationsAsync()`
- `provideOptimus()` with custom theme preset
- `provideAuthentication()`, `provideAuthorization()`, `provideCommonStore()`
- Akita devtools via `provideEnvironmentInitializer()`
- `angular-host` additionally provides its app-specific configuration and theme

### `app.routes.ts` — minimal top-level routes:

```typescript
{ path: "erreur-application", component: ApplicationErrorComponent }
{ path: "", loadChildren: () => import("@core").then(m => m.coreRoutes) }
{ path: "**", redirectTo: "" }
```

### `AppHostComponent`

- Standalone, `OnPush`, uses `inject()`
- Shows `SplashScreenComponent` via `@if` control flow while data loads

### Guards

- Class-based `@Injectable({ providedIn: 'root' })` with `canMatch()` returning `Observable<boolean | UrlTree>`
- `AppHostGuard` (angular-host): chains authentication → authorization
- Additional guards may be registered for application-specific route context or authorization

## Runtime Configuration

**Not** build-time environment files. Environment files only contain `{ production: boolean }`.

Runtime config is loaded from `assets/app-config.json` at bootstrap via `AppConfigInitService`. At deployment, [scripts/tokenize-apps.ps1](../scripts/tokenize-apps.ps1) injects environment-specific values:
- `authConfig.issuer`, `authConfig.clientId`, `authConfig.oauthInterceptorRegex`
- `baseUrls.angularHostApi`

## Styling Architecture

Three-tier SCSS hierarchy. See skill `scss-styling-architecture` for full patterns, CSS custom properties, and layout classes.

| Layer | Prefix | Location | Purpose |
|-------|--------|----------|---------|
| Global shared | `abm-` | [public/css/](../public/css/) | OpenNG UI overrides + layout utilities reusable by applications |
| angular-host | `agh-` | [app/src/styles.scss](src/styles.scss) | Application theme and global styles |

## E2E Testing (Playwright)

Config: [angular-host-e2e/playwright.config.ts](angular-host-e2e/playwright.config.ts) (when the E2E project is configured)

- Uses `@nx/playwright/preset` with `nxE2EPreset`
- Runs against 3 browsers: Chromium, Firefox, WebKit
- Auto-starts dev server via `npx nx run <app>:serve`
- `ignoreHTTPSErrors: true`, trace on first retry
- Credentials loaded via `dotenv` from `src/my.env`

### Test patterns

- **ARIA snapshot matching** (`toMatchAriaSnapshot()`) is the preferred assertion style
- Tests exercise **real Keycloak authentication** (not mocked)
- Login flow → verify toolbar, sidebar, version
- Record workflow → verify type navigation
- UI labels in French

### Test files

| App | Spec | Coverage |
|-----|------|----------|
| angular-host | `connexion_accueil_v2.spec.ts` | Login flow + layout verification |
| angular-host | `parcours_choix_type_record.spec.ts` | Record workflow with category/type selection |
