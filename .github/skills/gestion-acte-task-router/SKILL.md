---
name: gestion-acte-task-router
description: "Meta-skill that routes your task to the right skill(s) based on what you're trying to do. Use when unsure which skill applies, or when a task spans multiple concerns. Covers: components, forms, state, routes, API binding, styling, charts (Chart.js), accessibility, PrimeNG, and module boundaries."
---

# Task Router

Use this skill to identify which other skill(s) to load for a given task. Match the task description below and load the recommended skills.

## Decision Tree

### Creating or modifying a component
→ Load: `angular-component`
- If the component contains a form → also load: `reactive-forms-pattern`
- If you need to choose PrimeNG components → also load: `primeng-mapping`
- If the component needs state management → also load: `akita-store-triad`

### Creating or modifying routes
→ Load: `feature-route-provider-guards`
- If adding guards or resolvers → included in the same skill
- If the route needs new providers → included in the same skill

### Creating or modifying state management
→ Load: `akita-store-triad`
- If wiring to a backend endpoint → also load: `api-endpoint-discovery`

### Creating or modifying forms
→ Load: `reactive-forms-pattern`
- If the form is part of a multi-step record workflow → check the base class hierarchy in the skill's references
- If you need to add validators → check GestionActeValidators in the skill's references

### Binding UI to backend data
→ Load: `api-endpoint-discovery`
- If you also need state management → also load: `akita-store-triad`

### Building a new feature from a written spec or Stitch prototype
→ Use the **Feature Plan** agent first, then **Feature Implementation** agent.
The Feature Plan agent loads skills in order:
1. `stitch-html-parsing` — extract UI intent (if Stitch HTML)
2. `api-endpoint-discovery` — identify backend endpoints
3. `akita-store-triad` — state management decisions
4. `primeng-mapping` — map to PrimeNG components
5. `reactive-forms-pattern` — form design (if forms detected)
6. `chartjs-expert` — chart design (if charts detected)

The Feature Implementation agent loads skills in order:
1. `angular-component` — scaffold components
2. `primeng-mapping` — import PrimeNG components
3. `reactive-forms-pattern` — implement forms (if applicable)
4. `akita-store-triad` — wire state (if needed)
5. `feature-route-provider-guards` — set up routes
6. `scss-styling-architecture` — apply styles
7. `nx-boundary-audit` — verify module boundaries

### Building from a Stitch HTML prototype
→ Use the **Feature Plan** agent with the Stitch HTML as input.
The agent loads skills in order:
1. `stitch-html-parsing` — extract UI intent from HTML
2. `primeng-mapping` — map to PrimeNG components
3. `api-endpoint-discovery` — identify backend endpoints

### Styling work
→ Load: `scss-styling-architecture`
- If choosing PrimeNG components → also load: `primeng-mapping`

### Accessibility review
→ Load: `accessibility-best-practices`
- Quick pass: run triage + native HTML check only
- Full audit: run every section of the skill

### Module boundary issues
→ Load: `nx-boundary-audit`
- If creating a new library → also check the tag selection guide

### Choosing a PrimeNG component
→ Load: `primeng-mapping`
- Check the component catalog reference for import paths

### Creating, reviewing, or fixing a chart
→ Load: `chartjs-expert`
- If the chart component is being created from scratch → also load: `angular-component`
- If chart data comes from a backend endpoint → also load: `api-endpoint-discovery`
- If chart state needs to be shared across components → also load: `akita-store-triad`

### Creating or modifying a data service
→ Auto-applied: `data-service.instructions.md` (via `applyTo: **/*-data.service.ts`)
- If searching for endpoints or DTOs → also load: `api-endpoint-discovery`
- If the data service feeds an Akita store → also load: `akita-store-triad`

### Reviewing code changes (MR / PR review)
→ Use agent: `Code Review`
- The agent loads skill `code-review-checklist` automatically
- It conditionally loads specialized skills based on changed file types
- If only accessibility review is needed → load: `accessibility-best-practices` directly instead
- If only module boundary audit is needed → load: `nx-boundary-audit` directly instead

## Skill Index

| Skill | Domain |
|-------|--------|
| `angular-component` | Component boilerplate, OnPush, inject, selectors, signals |
| `reactive-forms-pattern` | Typed forms, validators, error display, CVA hierarchy |
| `akita-store-triad` | Store + Query + StoreService, makeEnvironmentProviders |
| `feature-route-provider-guards` | Routes, lazy loading, providers, guards, resolvers |
| `primeng-mapping` | PrimeNG v20 component selection and imports |
| `scss-styling-architecture` | SCSS 3-tier hierarchy, CSS properties, layout classes |
| `nx-boundary-audit` | Module boundary tags, lint violations, new lib setup |
| `api-endpoint-discovery` | Generated API client search, DTO mapping, state wiring |
| `stitch-html-parsing` | Stitch HTML → Angular implementation brief |
| `accessibility-best-practices` | WCAG 2.2 AA review, ARIA, keyboard, contrast |
| `chartjs-expert` | Chart.js v4.5.1: chart type selection, dataset modeling, options, performance, a11y |
| `code-review-checklist` | Code review: 5-dimension checklist (sécurité, performance, accessibilité, architecture, autres soucis), severity scoring, report template |
