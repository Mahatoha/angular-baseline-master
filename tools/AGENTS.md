# Tools — Agent Guidelines

Custom Nx generators for code generation.

## OpenAPI Client Generator

Generates a TypeScript API client from an OpenAPI/Swagger spec and creates an Nx library to host it.

### Usage

```bash
# Against local API (dev)
npm run api-gen-angular-host

# Against Docker container
npm run api-gen-angular-host

# Custom API
npx nx generate @angular-host/generators:open-api-client --apiName=<name> --baseUrl=<url>
```

### What It Does

1. Creates (or updates) a library at `libs/shared/apis/<apiName>/`
2. Tags the library with `scope:common,scope:shared,type:data-access`
3. Sets import path to `@shared/apis/<apiName>`
4. Fetches `<baseUrl>/swagger/v1/swagger.json`
5. Runs `ng-openapi-gen` to generate TypeScript API client code
6. Generates custom configuration class, base service, and request builder

### Schema

Defined in [generators.json](generators/generators.json):

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `apiName` | string | yes | Name of the API (used for lib folder and import path) |
| `baseUrl` | string | yes | Base URL of the API serving the Swagger spec |

### Generated Output

```
libs/shared/apis/<apiName>/
  src/
    lib/
      fn/           # Individual API operation functions
      models/       # TypeScript interfaces from OpenAPI schemas
      api.ts        # Main API service class
      api-configuration.ts
      base-service.ts
      request-builder.ts
    index.ts         # Barrel export
```

### Important Rules

- **Never edit generated files manually** — they will be overwritten on next generation
- Generated code is **excluded from SonarQube** analysis (see [sonar-project.properties](../sonar-project.properties))
- Wrap generated API calls in DataService classes under `@angular-baseline-master/api-gateway` — see [libs/shared/AGENTS.md](../libs/shared/AGENTS.md)
- If the API spec changes, re-run the generator to update the client

### Implementation

- Generator source: [generators/src/open-api-client/](generators/src/open-api-client/)
- Uses `@nx/angular/generators#libraryGenerator` internally
- Helpers in [generators/src/utils/](generators/src/utils/): `generateOpenApi`, `getProjectName`, `getProjectRoot`, `visitAllFiles`
