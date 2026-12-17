---
name: nx-boundary-audit
description: "Use when auditing or fixing Nx module boundary violations in this project. Covers: scope and type tag constraints, enforce-module-boundaries ESLint config, adding tags to new libs, diagnosing violations, and common fix patterns."
argument-hint: "lib name or violation context (e.g. 'shared/agents/ui importing common/store', 'new lib tags')"
---

# Nx Module Boundary Audit

## When to Use
- Creating a new library and choosing its tags
- Diagnosing a `@nx/enforce-module-boundaries` lint error
- Reviewing whether a dependency between two libraries is allowed
- Auditing all libraries for tag compliance
- Refactoring imports after moving code between libraries

---

## 1. Tag System

Every library has tags in its `project.json` under `"tags"`. Two dimensions are enforced:

### Scope Tags

Control which apps can import which libraries.

| Tag | Meaning | Can depend on |
|-----|---------|---------------|
| `scope:agents` | Agents app specific | `scope:agents`, `scope:common` |
| `scope:usagers` | Usagers app specific | `scope:usagers`, `scope:common` |
| `scope:common` | Shared across both apps | `scope:common` only |
| `scope:shared` | Generic shared | NOT `scope:core` |

### Type Tags

Enforce layered architecture — each layer can only depend on layers below.

```
type:feature → type:ui → type:state-management → type:domain → type:data-access → type:utilities
```

| Tag | Can depend on |
|-----|---------------|
| `type:feature` | `type:feature`, `type:ui`, `type:state-management`, `type:domain`, `type:utilities` |
| `type:ui` | `type:ui`, `type:state-management`, `type:domain`, `type:utilities` |
| `type:state-management` | `type:state-management`, `type:domain`, `type:utilities` |
| `type:domain` | `type:domain`, `type:data-access`, `type:utilities` |
| `type:data-access` | `type:data-access`, `type:utilities` |
| `type:utilities` | `type:utilities` only |

### Techno Tags

| Tag | Can depend on |
|-----|---------------|
| `techno:angular` | `techno:angular`, `techno:typescript` |
| `techno:typescript` | `techno:typescript` only |

---

## 2. ESLint Configuration

The boundary rules are defined in [eslint.config.mjs](../../eslint.config.mjs) under `@nx/enforce-module-boundaries`:

```js
"@nx/enforce-module-boundaries": [
    "error",
    {
        enforceBuildableLibDependency: true,
        allow: ["^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$"],
        depConstraints: [
            { sourceTag: "scope:agents", onlyDependOnLibsWithTags: ["scope:agents", "scope:common"] },
            { sourceTag: "scope:usagers", onlyDependOnLibsWithTags: ["scope:usagers", "scope:common"] },
            { sourceTag: "scope:common", onlyDependOnLibsWithTags: ["scope:common"] },
            // ... type constraints follow the same pattern
        ],
    },
],
```

---

## 3. Diagnosing Violations

When you see `@nx/enforce-module-boundaries` lint errors:

### Step 1 — Identify the violating import

The error message contains: source project → target project, and which tag constraint is violated.

### Step 2 — Check both project tags

```bash
# Find the tags for a project
npx nx show project <project-name> --json | Select-String tags
```

Or read the `project.json` file directly:

```json
// libs/shared/agents/ui/project.json
{ "tags": ["scope:agents", "type:ui", "techno:angular"] }
```

### Step 3 — Determine the fix

| Violation type | Fix |
|---------------|-----|
| Scope mismatch | Move the code to a common lib, or create a shared interface |
| Type layer inversion | Restructure: extract the dependency to a lower layer |
| Missing tags | Add the correct tags to `project.json` |
| Circular dependency | Break the cycle by extracting shared types to a `domain` or `utilities` lib |

---

## 4. Adding Tags to a New Library

When creating a library via Nx generator:

```bash
npx nx generate @nx/angular:library \
    --name=my-lib \
    --directory=libs/shared/common/my-lib \
    --tags="scope:common,type:ui,techno:angular"
```

If tags were omitted, add them to `project.json`:

```json
{
    "name": "my-lib",
    "tags": ["scope:common", "type:ui", "techno:angular"]
}
```

### Tag selection guide

| Library location | Scope | Typical type |
|-----------------|-------|-------------|
| `libs/shared/common/*` | `scope:common` | varies |
| `libs/shared/agents/*` | `scope:agents` | varies |
| `libs/shared/usagers/*` | `scope:usagers` | varies |
| `libs/shared/apis/*` | `scope:common,scope:shared` | `type:data-access` |
| `libs/features/agents/*` | `scope:agents` | `type:feature` |
| `libs/features/usagers/*` | `scope:usagers` | `type:feature` |
| `libs/features/common/*` | `scope:common` | `type:feature` |
| `libs/core/agents` | `scope:agents` | `type:feature` |
| `libs/core/usagers` | `scope:usagers` | `type:feature` |

---

## 5. Full Audit Procedure

Run the linter to find all boundary violations:

```bash
npm run lint
```

Or for a specific project:

```bash
npx nx lint <project-name>
```

To audit all project tags programmatically:

```bash
npx nx show projects --json | ConvertFrom-Json | ForEach-Object { npx nx show project $_ --json | ConvertFrom-Json | Select-Object name, tags }
```

---

## Common Pitfalls

- **Missing `scope:common` on shared libs** — a common-scope lib that depends on another common-scope lib still needs `scope:common` on both
- **Feature libs importing other features** — avoid cross-feature imports; extract shared logic to `type:ui` or `type:domain`
- **Generated API client tags** — `libs/shared/apis/*` must have `scope:common,scope:shared,type:data-access`
- **Core libs** — `libs/core/*` are `type:feature` since they define the app shell routes

---

## Checklist

- [ ] Every library has both `scope:*` and `type:*` tags in `project.json`
- [ ] Tags match the library's directory location
- [ ] `npm run lint` passes with no boundary violations
- [ ] New libraries created via `nx generate` include `--tags` parameter
- [ ] No cross-feature imports — shared code lives in `shared/` libs
