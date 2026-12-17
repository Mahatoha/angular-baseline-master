---
description: "Use when creating, reviewing, or modifying DataService classes that map DTOs to domain models. Enforces mapping conventions, date conversion, and enum casting rules."
applyTo: "**/*-data.service.ts"
---

# DataService Rules

- `@Injectable({ providedIn: 'root' })` — always
- Use `inject()` for DI — never constructor parameter injection
- Inject `GestionActesApi` via `inject(GestionActesApi)`
- Import DTOs from `@shared/apis/angular-baseline-master`
- Import domain models from `@angular-baseline-master/domain`
- Public methods return `Observable<DomainModel>` — never expose DTOs to consumers

## DTO ↔ Domain Mapping

**Prefer same name and structure** between DTO and domain properties. Only diverge when the backend contract forces it.

### When to use direct cast (no mapping method)

When DTO and domain interfaces are structurally identical (same property names and compatible types), use `as unknown as`:

```typescript
return this.api.invoke(agentsGet$Json).pipe(
  map((agents: Array<AgentDto>) => agents.map((agent: AgentDto) => agent as unknown as Agent))
);
```

### When to create a private mapping method

Create a mapping method when **any** of these apply:
- Property names differ between DTO and domain
- Dates need conversion (`string` → `Date` or vice versa)
- Enums need casting (DTO enum → domain enum)
- Null coalescing is needed (`undefined` → default value)
- Nested objects require recursive mapping
- Conditional properties or filtering logic

**Naming convention:**
- DTO → domain: `private mapTo<DomainName>(dto: <DtoType>): <DomainType>`
- Domain → DTO: `private mapTo<DtoName>(entity: <DomainType>): <DtoType>`

### Mapping patterns (choose by complexity)

1. **Spread + selective overrides** — most fields align, only enums/dates differ:
   ```typescript
   private mapToDocumentOverview(dto: DocumentOverviewDto): DocumentOverview {
     return {
       ...dto,
       createdAt: new Date(dto.createdAt),
       documentStatus: dto.documentStatus as unknown as DocumentStatus,
     };
   }
   ```

2. **Explicit object literal** — field renames, complex nested structures, or heavy transformation:
   ```typescript
   private mapToRecordDetails(dto: RecordDetailsDto): RecordDetails {
     return {
       id: dto.id,
       amount: dto.amount,
       reference: dto.reference ?? "",
       statusCode: dto.statusCode as unknown as RecordStatus,
     } as RecordDetails;
   }
   ```

3. **Conditional nested mapping** — optional nested entities:
   ```typescript
   if (dto.paiements) {
     entity.paiements = dto.paiements.map((p) => this.mapToPaiement(p));
   }
   ```

### Date conversion

Always use utilities from `@angular-baseline-master/utils` — **never** `new Date(dateString)` for backend dates:
- DTO → domain: `fromDateString(dto.date)` / `fromDateTimeString(dto.dateTime)`
- Domain → DTO: `toDateString(entity.date)` / `toDateTimeString(entity.dateTime)`

### Enum casting

- DTO → domain: `dto.status as unknown as DomainStatus`
- Domain → DTO: `entity.status as unknown as DtoStatus`

### Null coalescing

- Strings: `dto.field ?? ""`
- Arrays: `dto.items ?? []`
- Dates: conditional ternary (`dto.date !== undefined ? fromDateString(dto.date) : undefined`)

### Reference implementation

See `libs/shared/common/api-gateway/src/lib/record-data.service.ts` — demonstrates all mapping patterns including bidirectional mapping.
