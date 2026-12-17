---
name: accessibility-best-practices
description: "Use when reviewing, creating, or modifying accessible UI in this project. Covers WCAG 2.2 AA triage, severity-based a11y review, semantic HTML, ARIA, keyboard and focus behavior, form accessibility, color contrast, Angular-specific patterns, and repo-friendly verification steps."
argument-hint: "scope or surface to review (e.g. 'app modal dialog', 'multi-step form', 'shared form inputs')"
---

# Accessibility Best Practices

## When to Use
- Reviewing a component, page, or workflow for accessibility regressions
- Building new UI that must meet WCAG 2.2 AA expectations
- Fixing keyboard, focus, ARIA, form, or contrast issues
- Auditing Angular templates before merge
- Turning broad a11y feedback into prioritized implementation work

---

## 1. Start With Scope

Classify the request before proposing changes.

| Scope | Typical outcome |
|-------|-----------------|
| Single component | Check semantics, accessible name, focus states, keyboard support |
| Form section | Check labels, error linkage, required state, submit failure behavior |
| Modal or overlay | Check focus trap, Escape behavior, trigger focus restoration |
| Route or full page | Check landmarks, heading structure, title, skip link, route announcements |
| Full feature flow | Run the full review workflow and prioritize issues by severity |

If the user asks for a quick pass, run steps 2, 3, and 6 only. If the user asks for a full audit, run every step.

---

## 2. Run A Fast Triage

Check the highest-risk failures first.

### Critical blockers
- Non-interactive elements used as buttons or links
- Missing labels for form fields
- Missing accessible name for icon-only buttons
- `aria-hidden="true"` on focusable elements
- Keyboard traps or overlays without Escape handling
- Missing table headers for data tables
- Text or non-text contrast below minimum thresholds
- Informational images without alt text

### Important follow-ups
- Missing landmarks or skip link
- Heading hierarchy gaps
- Mouse-only interactions without keyboard equivalent
- Errors not linked to inputs with `aria-describedby`
- Missing live region for dynamic status messages
- Route changes that are not announced to assistive technology
- Missing reduced-motion handling for non-essential animation

Use severity exactly like this:
- `CRITICAL`: blocks access or makes core functionality unusable; fix before merge
- `IMPORTANT`: significant barrier; fix in the same sprint
- `SUGGESTION`: usability improvement or polish; schedule intentionally

---

## 3. Prefer Native HTML First

Follow these rules before adding ARIA.

1. Use native controls whenever possible: `button`, `a`, `input`, `select`, `textarea`, `table`, `dialog`, `nav`, `main`.
2. Do not replace native semantics with custom roles unless native HTML cannot solve the problem.
3. Every interactive element needs an accessible name.
4. Every ARIA control must be keyboard operable.
5. Never keep a focusable element inside content hidden with `aria-hidden="true"`.

When fixing markup, prefer semantic replacement over patching a `div` with multiple ARIA attributes.

---

## 4. Audit By Category

### Semantic structure
- Confirm `html[lang]` is set in the app shell
- Use landmarks: `header`, `nav`, `main`, `footer`
- Keep headings in logical order
- Use descriptive link text
- Use proper table headers and captions for data tables

### Keyboard and focus
- Verify all interactions work with keyboard only
- Keep DOM focus order aligned with visual order
- Ensure focus indicators remain visible
- Add a skip link for page-level layouts
- Return focus to the trigger after dialog close
- Avoid positive `tabindex` values

### Forms
- Pair each input with a visible label or accessible name
- Link errors with `aria-describedby`
- Mark invalid controls with `aria-invalid` when appropriate
- Use native `required` or `aria-required` correctly
- On submit failure, focus the first invalid field or an error summary
- Never treat placeholder text as the only label

### Visual and motion
- Text contrast: 4.5:1 for normal text, 3:1 for large text
- Non-text contrast: 3:1 for controls, icons, and focus indicators
- Do not rely on color alone to convey meaning
- Verify reflow at 320px CSS width without two-dimensional scrolling
- Respect `prefers-reduced-motion` for non-essential animation

### Dynamic content
- Announce status updates with `role="status"`, `role="alert"`, or `aria-live`
- Ensure route changes have a page title and screen reader announcement path
- Keep popup content dismissible, hoverable, and persistent when shown on hover or focus

See the detailed review matrix in [./references/review-checklist.md](./references/review-checklist.md).

---

## 5. Angular-First Fixes

Apply Angular-specific guidance that fits this repo.

### Template interactions
- Replace `(click)` on `div` or `span` with a native `button` when possible
- If a non-native element is unavoidable, add `role`, `tabindex="0"`, and keyboard handlers for Enter and Space
- Keep `ChangeDetectionStrategy.OnPush` and `inject()` patterns consistent with the repo when touching component code

### Dialogs and overlays
- Prefer Angular CDK or framework dialog utilities that manage focus trapping and restoration
- If using a custom modal, use `cdkTrapFocus` and restore focus to the invoking control on close
- Support Escape to dismiss unless dismissal would destroy required user confirmation

### Routing
- Ensure each route has a descriptive title
- Announce route changes with `LiveAnnouncer` when navigation would otherwise be silent to assistive technology
- After major route changes, move focus to the main heading or another logical page anchor if needed

### Forms in this monorepo
- Use the repo's reactive form patterns and accessible validation behavior
- Keep labels visible even when placeholders exist
- Make sure validation errors are exposed programmatically, not only visually
- When reviewing multi-section forms, watch for recursive validation updates and preserve current reactive-form conventions

---

## 6. Verification Workflow

Validate the fix, not just the code shape.

1. Keyboard-only pass
- Tab through the flow
- Use Shift+Tab to verify reverse navigation
- Use Enter and Space on interactive controls
- Use Escape on overlays, dialogs, menus, and popups

2. Screen reader and announcement smoke check
- Confirm control names and roles make sense
- Confirm live regions announce success and error states
- Confirm route changes are understandable when content swaps without full page reload

3. Responsive and visual pass
- Check 320px width reflow
- Check zoom up to 200%
- Check focus visibility and contrast
- Check reduced-motion behavior

4. Repo-aware testing follow-up
- Add or update unit tests when logic changes justify it
- For user flows, consider Playwright coverage and prefer assertions that preserve accessible behavior
- In this repo, ARIA snapshot assertions are already used in end-to-end tests and are a good fit for critical workflow verification

---

## 7. Output Format

When reporting findings or implementation guidance:
- Group issues by `CRITICAL`, `IMPORTANT`, then `SUGGESTION`
- Cite the affected file and UI surface
- Name the impacted rule or WCAG concept when known
- Prefer a concrete fix over generic advice
- Call out verification still needed if you could not run it

Example finding shape:
- `CRITICAL`: icon-only close button has no accessible name; add `aria-label="Fermer"` on the button and keep the SVG decorative with `aria-hidden="true"`

---

## 8. Completion Checklist

- [ ] Semantic HTML is preferred over custom ARIA widgets
- [ ] All interactive elements have an accessible name
- [ ] All functionality works with keyboard only
- [ ] Focus order and focus visibility are preserved
- [ ] Dialogs trap focus and restore it on close
- [ ] Forms expose labels, required state, and linked errors
- [ ] Dynamic status changes are announced
- [ ] Contrast and reflow checks meet WCAG 2.2 AA expectations
- [ ] Angular route and overlay patterns remain accessible
- [ ] Verification steps are documented or executed

---

## 9. Pitfalls

- Do not add redundant ARIA to native elements
- Do not hide focus styles without a visible replacement
- Do not use placeholder text as the only label
- Do not rely on color alone for status, error, or required state
- Do not use positive `tabindex`
- Do not leave modal focus behavior implicit in custom overlays
- Do not treat automated checks as a complete accessibility review
