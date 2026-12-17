---
name: api-endpoint-discovery
description: "Use when planning a feature that needs to bind UI fields to backend data. Searches the auto-generated `libs/shared/apis/gestion-actes` client to identify matching services/DTOs, maps DTO fields to UI labels (French ↔ English), and proposes Akita Store/Query/StoreService wiring. Reference: regenerate the client via `npm run api-gen-gestion-acte-localhost` when no matching endpoint exists."
---

# API Endpoint Discovery

Resolve UI data fields against the auto-generated API client and propose state management wiring when the codebase pattern calls for it. Loaded on demand from a feature plan.

Prerequisites: load `libs/shared/AGENTS.md` and `libs/features/AGENTS.md` before proceeding — they document the Store/Query/StoreService triad, DataService pattern, route-level providers, and generated API client rules that this skill depends on.

## When to Use

- A UI brief contains a "Data needs" section listing dynamic fields.
- A feature requires new HTTP calls or store wiring.

## When NOT to Use

- Purely static UI (no dynamic data).
- Form-only changes that touch validators only.

## User Interaction

This skill operates **collaboratively** — always ask the user for confirmation or hints:

- When multiple candidate endpoints match a field, present the options and ask the user which one to use.
- When no match is found, ask the user if they know the endpoint name or if the API client needs regeneration.
- When the mapping between a French UI label and an English DTO field is ambiguous, present the best guesses and let the user confirm.
- Before deciding on state management wiring (new store vs extend vs direct service call), present the recommendation and wait for approval.

## Inputs

A list of data needs, typically from the **UI from Stitch** or **UI from Image** agent:

| uiLabel | inferredField | cardinality | context |
|---|---|---|---|

`cardinality` ∈ `single | list | paginated`. `context` is the parent feature/page.

## Procedure

### 0 — Regenerate the API client (if needed)

If the user suspects the generated client is stale, or if initial searches yield no results:

1. **Ask the user for permission** before running any generation command.
2. Ask which variant (`localhost` vs `container`) based on their current setup. See `AGENTS.md` commands table for the exact scripts.
3. After regeneration completes, resume the search procedure.

**Never run the generation command without explicit user approval.**

### 1 — Inventory available services

List service files under `libs/shared/apis/gestion-actes/src/lib/api/*.service.ts`. Skim class names to narrow candidates by domain.

### 2 — Grep DTOs by inferred field

For each `inferredField`, search with French/English variants. Examples:

| Field intent | Regex |
|---|---|
| Recettes encaissées | `recette\|revenue\|encaiss\|income` |
| Pénalités | `penalit\|penalty\|fine` |
| Droits d'enregistrement | `droit\|registration\|enregistrement` |
| Record status | `status\|state` |

Search target: `libs/shared/apis/gestion-actes/src/lib/model/*.ts` for DTOs, `*.service.ts` for endpoints.

### 3 — Capture endpoint signature

For each candidate match, record: service class, method name, request shape, response DTO + relevant field path, Observable signature, and pagination wrapper if any.

### 4 — Determine state management approach

Not every endpoint requires an Akita store. Follow the conventions in `libs/shared/AGENTS.md` and `libs/features/AGENTS.md`:

**Use a Store when**: data is shared across multiple components in the same route tree, needs caching/optimistic updates, or an existing store already manages the entity.

**Use a direct service call or resolver when**: data is consumed by a single component, fetched once on route entry, or is simple read-only display.

Search `libs/features/**/state/` and `libs/shared/**/state/` for existing stores. Match by domain entity, not by UI label.

### 5 — Propose wiring and confirm with user

Present a recommendation for each field and **ask the user to confirm** before finalizing:

| Situation | Recommendation |
|---|---|
| Existing store already exposes the entity | Extend the StoreService; reuse the Query |
| New entity, shared across components | New Store/Query/StoreService triad in the feature lib |
| KPI / aggregate, shared display | Dedicated `*Stats` Store (single-state, not `EntityStore`) |
| Single-component, read-only display | Direct service call (no store) |
| Route-entry fetch, no reactivity needed | Resolver |

### 6 — Flag gaps

If no service or DTO matches:

- Mark the row as **GAP** in the output.
- Ask the user if they know the endpoint, or if the API client may be stale.
- If the user agrees the client may be stale, request permission to regenerate (see step 0).
- If still missing after regen, surface as a backend conversation — do not invent endpoints.

## Output

```
## API endpoint mapping

| UI field | Service.method | Response DTO.field | Cardinality | State approach | Component binding |
|---|---|---|---|---|---|
| ... | ... | ... | ... | Store/Direct/Resolver | ... |

## Gaps
- [field]: no matching endpoint. Action: ...

## State management summary
- Stores to extend: ...
- Stores to create: ...
- Direct service calls: ...
- Resolvers: ...
- Route-level providers needed: ...
```

## Pitfalls

- **Match semantics, not labels** — UI is French, DTOs may be English or mixed. Use field type + cardinality as a tiebreaker.
- **Watch for paginated wrappers** — `PagedResult<T>` vs raw `T[]` change the Query selectors and the component binding.
- **KPI tiles often need a dedicated stats endpoint** — don't aggregate client-side over a paginated list.
