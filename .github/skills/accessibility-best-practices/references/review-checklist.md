# Accessibility Review Checklist

Use this checklist when the user asks for a full audit instead of a quick review.

## Severity Model
- `CRITICAL`: users cannot access content or complete a core action; fix before merge
- `IMPORTANT`: serious barrier for assistive technology users; fix in the same sprint
- `SUGGESTION`: worthwhile improvement; plan intentionally

## POUR Review Matrix

### Perceivable
- [ ] Informational images have meaningful alt text
- [ ] Decorative images use empty alt text
- [ ] Videos include captions
- [ ] Pages use landmarks such as `header`, `nav`, `main`, and `footer`
- [ ] Headings follow logical order without gaps
- [ ] Text contrast is at least 4.5:1 for normal text and 3:1 for large text
- [ ] UI controls and focus indicators meet 3:1 non-text contrast
- [ ] Information is not conveyed by color alone
- [ ] Content reflows at 320px width without two-dimensional scrolling
- [ ] Text remains usable at 200% zoom
- [ ] Motion and hover-only content remain usable for users with reduced motion or keyboard-only interaction

### Operable
- [ ] All functionality works with keyboard only
- [ ] No keyboard trap exists
- [ ] Skip link exists for page-level layouts
- [ ] Focus order matches visual intent
- [ ] Focus styles are visible
- [ ] Focus is not obscured by sticky chrome
- [ ] Dialogs close with Escape when appropriate
- [ ] Focus returns to the trigger after dialog close
- [ ] Touch targets are at least 24x24 CSS pixels or effectively spaced

### Understandable
- [ ] Inputs have visible labels or equivalent accessible names
- [ ] Error messages are linked with `aria-describedby`
- [ ] Required fields use native `required` or correct ARIA support
- [ ] Submit failures focus the first invalid field or an error summary
- [ ] Controls do not trigger unexpected context changes on focus or input
- [ ] Authentication does not block paste or autofill without a strong reason

### Robust
- [ ] Interactive elements expose name, role, and state
- [ ] ARIA roles include required properties
- [ ] No focusable element is hidden with `aria-hidden="true"`
- [ ] Dynamic status updates are announced through a live region
- [ ] SPA route changes are announced or focused clearly
- [ ] Native HTML is used instead of unnecessary ARIA patterns

## Angular-Specific Checks
- [ ] `(click)` on non-interactive elements is replaced or fully keyboard-enabled
- [ ] Custom overlays use `cdkTrapFocus` or equivalent focus management
- [ ] Route changes have a title and announcement strategy when needed
- [ ] Form validation binds accessible state and descriptions

## Common Anti-Patterns To Flag Quickly
- `CRITICAL`: icon-only button without accessible name
- `CRITICAL`: form field without label
- `CRITICAL`: data table without headers
- `CRITICAL`: clickable `div` with no keyboard support
- `CRITICAL`: missing focus indicator after `outline: none`
- `IMPORTANT`: missing skip link on large page shell
- `IMPORTANT`: hover-only interaction with no focus equivalent
- `IMPORTANT`: route transition with no focus or announcement change
- `IMPORTANT`: color-only success or error signal

## Repo Verification Notes
- Prefer keyboard-only walkthroughs for any UI change
- For workflow-level regressions, use or extend Playwright coverage
- ARIA snapshot assertions are already used in this repo and are useful when validating accessibility structure in end-to-end flows
- Keep testing guidance proportionate to the scope of the change
