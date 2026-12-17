---
name: chartjs-expert
description: "Use when creating, reviewing, or fixing Chart.js v4.5.1 charts in Angular/Nx apps. Covers: chart-type selection, dataset modeling, scale/options tuning, plugins, performance, accessibility, responsive behavior, and debugging rendering/data issues."
argument-hint: "Chart request or issue (example: 'stacked bar monthly revenues with tooltip + export')"
---

# Chart.js Expert Workflow (v4.5.1)

Official docs: [Chart.js 4.5.1](https://www.chartjs.org/docs/4.5.1/)

## When to Use
- Building a new chart from feature requirements or mockups
- Refactoring an existing chart with wrong scales, legends, or interactions
- Debugging issues such as blank canvas, wrong labels, broken tooltips, or clipped axes
- Hardening charts for production: performance, accessibility, and maintainability

## Outcome
- A chart implementation with clear data contracts
- Correct Chart.js configuration for the use case
- Stable rendering in Angular with lifecycle-safe updates
- Verification checklist completed (functional + visual + a11y + perf)

## Inputs to Collect First
- Business question to answer with the chart
- Expected granularity and period (day/week/month/year)
- Comparison mode (single series, grouped, stacked, cumulative)
- Data source and null/empty behavior
- Interaction needs (tooltip, click, zoom/pan, export)
- Constraints (mobile layout, dark/light theme, max points)

## Procedure

### 1. Map the Business Question to a Chart Type
1. If trend over time: choose `line` or `bar` with time/category axis.
2. If composition over total: choose `doughnut`, `pie`, or `stacked bar`.
3. If distribution: choose `bar` histogram-style buckets.
4. If ranking/comparison: choose horizontal/vertical `bar`.

Decision points:
- Need exact values at every point: prefer bars or line with points enabled.
- Need cumulative contribution: use stacked datasets.
- Too many categories (>20): aggregate, paginate, or top-N + "Autres".

### 2. Define a Stable Data Contract
1. Normalize API data into a view model dedicated to charting.
2. Build deterministic `labels` and dataset arrays.
3. Handle missing values explicitly (`null` gap vs `0` value).
4. Sort data chronologically before chart binding.

Completion checks:
- Labels length equals every dataset length.
- No locale formatting in raw numeric values.
- Unit conversion is done once in mapper, not in tooltip callback.

### 3. Configure Chart.js Core Options
1. Start with minimal config: `type`, `data`, `options.responsive = true`.
2. Configure scales based on units and zero baseline needs.
3. Tune plugins: legend placement, tooltip formatting, title/subtitle.
4. Add interaction settings (`mode`, `intersect`) for readability.

Decision points:
- Monetary values: centralize formatting with `Intl.NumberFormat` in tick/tooltip callbacks.
- Dense timelines: reduce label density with `ticks.callback`.
- Multi-axis only when units differ and users can understand both axes.

### 4. Integrate Cleanly in Angular
1. Keep chart config creation pure (factory function/service) to simplify tests.
2. Instantiate chart after canvas is available.
3. Update data with controlled `chart.update()` calls.
4. Destroy chart instance on component teardown.

Completion checks:
- No memory leak from orphaned chart instances.
- No repeated global registration of the same plugins.
- Updates happen only when inputs actually changed.

### 5. Production Hardening
1. Performance:
   - Enable decimation for large line datasets.
   - Disable animations when data volume is high.
   - Avoid frequent full re-instantiation.
2. Accessibility:
   - Provide a textual summary near the chart.
   - Ensure color contrast and non-color distinction (dash, point style).
   - Keep legend and tooltip labels explicit.
3. Responsiveness:
   - Validate small viewport readability.
   - Set axis/title font sizes and label rotation thoughtfully.

### 6. Debugging Playbook
1. Blank chart:
   - Verify canvas dimensions and container visibility.
   - Verify required scales/plugins are registered.
2. Wrong values:
   - Log mapped labels + datasets before Chart.js binding.
   - Check string-to-number coercion and locale separators.
3. Broken tooltips/legend:
   - Validate callback return types and dataset labels.
4. Glitches on route changes:
   - Confirm `destroy()` was called before remount.

## Definition of Done
- Chart answers the intended business question in one glance
- Labels, units, and tooltips are consistent and localized
- Empty/loading/error states are handled
- Mobile and desktop rendering are both validated
- No console errors and no lifecycle leaks

## Prompt Starters
- "Build a Chart.js 4.5.1 stacked bar for monthly revenues by category with French currency formatting."
- "Review this chart config and fix tooltip formatting and y-axis ticks for EUR values."
- "Diagnose why this Chart.js line chart is blank after Angular route navigation."
- "Refactor this chart component for performance with 10k points and responsive behavior."