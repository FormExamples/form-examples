# CookieBanner

CookieBanner is a labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons, then confirms the choice.

**Status:** experimental — added 2026-12-09; not yet exercised with a screen reader.

## Implementation Notes

- Renders a `<section>` with `cookie-banner-question` (the consumer's question and the two buttons in `cookie-banner-actions`), `cookie-banner-accepted`, `cookie-banner-rejected` and, with `hideLabel`, `cookie-banner-hide`
- Choosing sets `decision`, calls `onDecision`, hides the question and shows and focuses the matching confirmation
- Accept and reject are the same element with the same weight, so rejecting is as easy as accepting
- Stores nothing and sets no cookie: saving the choice and loading scripts are the service's

## Props

- `label`: string (required) -- the region's name, such as "Cookies on Example Service"
- `acceptLabel`: string (required) -- the accept button's text, such as "Accept additional cookies"
- `rejectLabel`: string (required) -- the reject button's text, such as "Reject additional cookies"
- `decision`: `"accepted"` | `"rejected"` | undefined (bindable) -- the choice made in this banner; set it and the banner shows that confirmation
- `onDecision`: callback (optional) -- called with `"accepted"` or `"rejected"` when the person chooses. Web Components and HTML: also a `decision` event. Angular: the `decisionChange` output. Blazor: `DecisionChanged`
- `hideLabel`: string (optional) -- after a choice, a button with this text hides the banner
- `hidden`: boolean (default: false, bindable) -- the banner is hidden
- `children`: slot (required) -- the question: a heading and what the cookies are for
- `accepted`: slot (optional) -- shown, and focused, after accepting. Web Components: a child with the `accepted` attribute. Angular: `[accepted]`. Nunjucks: `acceptedHtml`
- `rejected`: slot (optional) -- shown, and focused, after rejecting. Web Components: a child with the `rejected` attribute. Angular: `[rejected]`. Nunjucks: `rejectedHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<section>`

## Usage

```svelte
<CookieBanner
  label="Cookies on Example Service"
  acceptLabel="Accept additional cookies"
  rejectLabel="Reject additional cookies"
  hideLabel="Hide cookie message"
  bind:decision
  onDecision={saveChoice}
>
  <h2>Cookies on Example Service</h2>
  <p>
    We use some essential cookies to make this service work. We'd also like to use analytics cookies
    to improve it.
  </p>
  {#snippet accepted()}<p>
      You've accepted additional cookies. <a href="/cookies">Change your cookie settings</a>.
    </p>{/snippet}
  {#snippet rejected()}<p>
      You've rejected additional cookies. <a href="/cookies">Change your cookie settings</a>.
    </p>{/snippet}
</CookieBanner>
```

## Keyboard Interactions

- Tab: move to the accept and reject buttons, and to any link in the question
- Enter or Space: choose; focus moves to the confirmation, which is read out
- Tab, then Enter or Space: hide the banner, when `hideLabel` is given

## ARIA

- A `<section>` named by `label`, so it is a region landmark a screen reader can find
- Two native buttons of equal weight; neither is preselected
- After a choice the question is hidden and the confirmation takes focus (`tabindex="-1"`), so it is read at once without a live region
- `data-decision` on the root for CSS

## When to Use

- A service that sets cookies or uses storage it does not need to work, such as analytics, where the law asks for consent first. Show it on every page until the person chooses, first in the page after the skip link.
- **Prominence:** rank 4 on the notice scale, with `banner`: something for everyone on the site, in a region, never a live region.

## When Not to Use

- A service that sets only essential cookies: say so on a cookies page instead. Lily's own components set none by default.
- A modal that blocks the page until the person chooses: the content stays usable before a choice.
- **Misuse:** a bright "Accept" beside a faint "Reject", a preselected choice, or "Reject" hidden behind "Settings". These are dark patterns, and regulators treat them as no consent.

## Headless

This headless component renders a `<section>`. It ships no CSS and no text, stores nothing and sets no cookie.

## Styles

The consumer provides all CSS styling. Hooks: `.cookie-banner`, `.cookie-banner[data-decision]`, `.cookie-banner-question`, `.cookie-banner-actions`, `.cookie-banner-accept`, `.cookie-banner-reject`, `.cookie-banner-accepted`, `.cookie-banner-rejected`, `.cookie-banner-hide`. Style both buttons alike.

## Testing

- A region named by `label`, with two buttons of the same element
- Accepting and rejecting each set `decision`, call `onDecision` once, and show and focus the matching confirmation
- `decision` set from outside shows its confirmation; hide sets `hidden`

## Known limitations

- Not yet checked with a screen reader.
- Hiding the banner removes the element that has focus, so focus returns to the start of the page; put the banner first in the page so that is where the person was.
- One question with two answers. A page of per-purpose choices (analytics, marketing) is the service's own form, built from `checkbox-group` or `radio-group`.

### Disabled controls

The accept and reject buttons are never disabled: a choice is always possible. Do not set `disabled` or `aria-disabled` on them.

## References

- AGENTS/headless.md
- GOV.UK Design System, "Cookie banner": https://design-system.service.gov.uk/components/cookie-banner/

---

Lily™ and Lily Design System™ are trademarks.
