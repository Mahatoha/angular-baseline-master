---
name: code-review-checklist
description: "Use when reviewing code changes in this project. Provides project-specific checklists across 5 dimensions: Sécurité, Performance, Accessibilité, Architecture, Autres soucis. Includes severity definitions, scoring formula, and the French-language report template."
argument-hint: "review scope (e.g. 'full review', 'security only', 'last 3 commits')"
---

# Code Review Checklist

## When to Use

- Reviewing code changes before merge (MR / PR)
- Performing a targeted review on a specific dimension (security, performance, etc.)
- Producing a structured code review report

## Positioning — What This Review Catches

This review **complements** automated tooling (ESLint, SonarQube, Trivy). Focus on issues that automation misses:

- Angular-specific patterns and project conventions
- Architectural drift and module boundary violations
- Akita store misuse, form pitfalls, reactive pattern bugs
- Context-dependent security and performance issues
- Accessibility gaps in templates

**Skip** issues already caught by ESLint rules, SonarQube analysis, or Trivy dependency scans unless the issue is particularly severe and worth highlighting.

---

## 1. Severity Definitions

| Emoji | Niveau | Signification | Action requise |
|-------|--------|---------------|----------------|
| 🔴 | Critique | Bloque l'accès, corrompt des données, ou expose une faille de sécurité | Fix before merge |
| 🟠 | Majeur | Barrier significative, dette technique importante, ou risque de régression | Fix dans le même sprint |
| 🟡 | Mineur | Amélioration de qualité, polish, ou convention non respectée | Planifier intentionnellement |

### Diff-Aware Severity Boost

When reviewing full files (not just diffs), apply a severity boost to issues found in **changed lines**:
- An issue that would normally be 🟡 in unchanged code becomes 🟠 if it's in a changed line
- An issue that would normally be 🟠 in unchanged code becomes 🔴 if it's in a changed line
- Pre-existing issues in unchanged lines are still reported but at their base severity

This ensures new/modified code is held to a higher standard while still surfacing pre-existing problems.

---

## 2. Scoring Formula

Each dimension starts at **10 points**. Deductions:

| Sévérité | Déduction |
|----------|-----------|
| 🔴 Critique | −3 |
| 🟠 Majeur | −2 |
| 🟡 Mineur | −1 |

Floor at **0**. A dimension with no findings scores **10/10**.

---

## 3. Review Categories

### 🔐 Sécurité

Check for OWASP Top 10 issues in the Angular context:

| Code OWASP | Quoi vérifier | Exemples dans ce projet |
|------------|---------------|-------------------------|
| A01 Broken Access Control | Route guards manquants ou mal configurés, `canMatch`/`canActivate` absents sur des routes protégées | Vérifier `AppHostGuard`, `AppContextGuard`, `AppProGuard` |
| A03 Injection | Usage de `innerHTML`, `bypassSecurityTrustHtml/Url/Script/ResourceUrl`, interpolation non-sanitisée | Préférer le binding `[textContent]` ou les pipes Angular |
| A04 Insecure Design | Secrets ou tokens dans les templates/code source, URLs d'API en dur dans le code (au lieu de `app-config.json`) | La config runtime est dans `assets/app-config.json`, jamais en dur |
| A05 Security Misconfiguration | `no-eval` violations, `document.cookie` direct, `localStorage` pour des données sensibles | ESLint interdit `eval` — vérifier les contournements |
| A07 Identity & Auth Failures | Mauvaise gestion des tokens OAuth, refresh silencieux cassé, intercepteurs manquants | Vérifier `provideAuthentication()`, `oauthInterceptorRegex` |
| A09 Logging & Monitoring | `console.log` en production (ESLint `no-console` sauf debug/info/error/time/timeEnd/trace) | Vérifier les contournements de la règle |

**Signaux d'alerte** :
- `bypassSecurityTrust*` → toujours 🔴
- `innerHTML` avec des données utilisateur → 🔴
- Route sans guard alors qu'elle devrait en avoir → 🟠
- URL d'API en dur → 🟠

### ⚡ Performance

| Type | Quoi vérifier | Seuils du projet |
|------|---------------|------------------|
| Bundle size | Imports larges (barrel imports de `primeng` au lieu de `primeng/<module>`) | Warning 500KB, Error 1MB (initial) |
| Component styles | Taille des fichiers SCSS de composant | Warning 4KB, Error 8KB |
| Change detection | Appels de méthode dans les templates, getters complexes sans signals/pipes | Préférer les signals ou `async` pipe |
| `@for` sans `track` | Boucles `@for` sans expression `track` | Toujours fournir `track` |
| Lazy loading | Modules/composants chargés en eager alors qu'ils devraient être lazy | Vérifier que les features utilisent `loadChildren` |
| Providers eagerness | Services avec `providedIn: 'root'` qui ne sont utilisés que dans une feature | Utiliser les route-level providers |
| N+1 subscriptions | Subscriptions imbriquées (`.subscribe()` dans un `.subscribe()`) | Utiliser `switchMap`/`mergeMap`/`concatMap` |
| Observable leaks | Subscriptions manuelles sans `takeUntilDestroyed()` ou `DestroyRef` | Préférer `async` pipe ou `takeUntilDestroyed()` |

**Signaux d'alerte** :
- `import { ... } from 'primeng'` (bare import) → 🟠
- `.subscribe()` imbriqué → 🟠
- Appel de méthode dans un template `{{ getData() }}` → 🟠
- `@for` sans `track` → 🟡

### ♿ Accessibilité

Pour une revue approfondie, charger le skill `accessibility-best-practices`. Checklist rapide :

| Critère WCAG | Quoi vérifier |
|-------------|---------------|
| 1.1.1 Non-text Content | Images sans `alt`, icônes interactives sans accessible name |
| 1.3.1 Info & Relationships | Inputs sans `<label>` associé, tableaux sans `<th>` |
| 2.1.1 Keyboard | Éléments interactifs non accessibles au clavier (`div` cliquable sans `role="button"` + `tabindex`) |
| 2.4.3 Focus Order | `tabindex` positif, ordre de focus incohérent avec l'ordre visuel |
| 2.4.7 Focus Visible | Suppression des indicateurs de focus (`:focus { outline: none }` sans alternative) |
| 3.3.1 Error Identification | Erreurs de formulaire non liées aux inputs via `aria-describedby` |
| 3.3.2 Labels or Instructions | `formControl` sans label visible ou `aria-label` |
| 4.1.2 Name, Role, Value | Composants custom sans rôle ARIA, boutons icône-only sans `aria-label` |

**Signaux d'alerte** :
- `<div (click)="...">` sans `role` ni `tabindex` → 🔴
- Input sans label → 🔴
- Bouton icône sans `aria-label` → 🟠
- `outline: none` sans alternative → 🟡

### 🏗️ Architecture

| Principe | Quoi vérifier | Référence projet |
|----------|---------------|------------------|
| Nx boundaries | Imports entre libs qui violent les contraintes scope/type | Charger skill `nx-boundary-audit`, vérifier `project.json` tags |
| Selector prefix | Composants avec mauvais préfixe (`ga-` vs `gaa-` vs `gau-`) | `scope:common` → `ga-`, `scope:agents` → `gaa-`, `scope:usagers` → `gau-` |
| Layered architecture | Feature qui importe directement un service API au lieu de passer par data-access | `type:feature` ne peut pas dépendre de `type:data-access` directement |
| Form patterns | Forms qui n'utilisent pas `GestionActeValidators`, `ControlErrorsDirective` | Charger skill `reactive-forms-pattern` |
| Import paths | Imports relatifs entre libs au lieu d'utiliser les path aliases (`@core/*`, `@gestion-acte/*`, etc.) | Vérifier `tsconfig.base.json` aliases |
| PrimeNG imports | `import { ... } from 'primeng'` au lieu de `import { ... } from 'primeng/<module>'` | Règle ESLint `no-restricted-imports` |
| SRP / SOLID | Composant ou service avec trop de responsabilités | Fichiers > 300 lignes → vérifier si un découpage est nécessaire |
| Store triad | Store sans Query, ou StoreService manquant | Charger skill `akita-store-triad` |
| Generated API | Modifications manuelles dans `libs/shared/apis/` | JAMAIS éditer — régénérer avec `npm run api-gen-gestion-acte-localhost` |

**Signaux d'alerte** :
- Import cross-scope (ex: `scope:usagers` importent `scope:agents`) → 🔴
- Import cross-type (ex: `type:feature` importe `type:data-access`) → 🟠
- Fichier modifié dans `libs/shared/apis/` → 🔴
- Import relatif entre libs → 🟡

### 🐛 Autres soucis

Erreurs et mauvaises pratiques Angular, bugs logiques, problèmes réactifs :

| Type | Quoi vérifier |
|------|---------------|
| `valueChanges` recursion | `form.updateValueAndValidity()` dans un `valueChanges` sans `{ emitEvent: false }` — **Known Pitfall** du projet |
| OnPush violations | Mutation directe d'objets/arrays au lieu de créer de nouvelles références (incompatible avec `ChangeDetectionStrategy.OnPush`) |
| Signal nullability | Accès à `.value` d'un signal sans vérifier `undefined`/`null` |
| Missing `takeUntilDestroyed` | `.subscribe()` manuel dans un composant sans `takeUntilDestroyed()` ou `DestroyRef` |
| Unsubscribed observables | Subscription stockée sans unsubscribe dans `ngOnDestroy` (préférer `takeUntilDestroyed`) |
| Wrong RxJS operator | `switchMap` utilisé là où `concatMap`/`exhaustMap` serait correct (perte de requêtes) |
| Race conditions | Appels asynchrones parallèles sans gestion de l'ordre de résolution |
| TypeScript strict | `any` explicite (interdit par ESLint `no-explicit-any`), assertions non-null (`!`) abusives |
| Akita misuse | Appel direct au Store au lieu de passer par le StoreService, Query sans méthode `select*` |
| Logic errors | Off-by-one, comparaisons inversées, conditions toujours vraies/fausses, fallthrough dans switch |
| `inject()` context | `inject()` appelé en dehors du contexte d'injection (hors constructeur ou champ de classe) |
| Lifecycle hooks | `ngOnInit` qui fait du travail lourd pouvant être déplacé dans un resolver |

**Signaux d'alerte** :
- `updateValueAndValidity()` dans `valueChanges` sans `emitEvent: false` → 🔴
- `.subscribe()` sans cleanup dans un composant → 🟠
- `switchMap` sur une action de sauvegarde (perte de requêtes) → 🟠
- `as any` ou `!` non-null assertion → 🟡
- `inject()` dans une méthode au lieu d'un champ de classe → 🟡

---

## 4. Report Template

The report template is in [report-template.md](report-template.md).

Fill it for every review. Replace `{placeholders}` and `N`/`X` with computed values. If a dimension has no findings, write "Aucun problème détecté" in its section.

---

## 5. Skill Loading Guide

Selon les fichiers modifiés, charger les skills complémentaires :

| Fichiers modifiés | Skill(s) à charger |
|-------------------|--------------------|
| `*.component.ts`, `*.component.html` | `angular-component` |
| `*form*` | `reactive-forms-pattern` |
| `*store*`, `*query*`, `*store-service*` | `akita-store-triad` |
| `*.routes.ts`, `*routing*` | `feature-route-provider-guards` |
| `*.scss` | `scss-styling-architecture` |
| Revue Architecture demandée | `nx-boundary-audit` |
| Revue Accessibilité approfondie | `accessibility-best-practices` |

Lire également les fichiers `AGENTS.md` des répertoires touchés pour les conventions locales.
