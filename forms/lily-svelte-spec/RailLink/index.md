# RailLink

RailLink is a link in a navigation rail: an icon or initials with its label, one native link in both states.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders one native `<a href>`, the same element expanded and compact, so opening in a new tab, copying the address and every other link behaviour stay the browser's
- Holds a `rail-link-icon` (the icon, or else `initials`) and a `rail-link-label`; the theme hides the label visually while compact, never with `display: none`
- Inside a compact `rail-nav`, reveals the label beside it on hover and keyboard focus (a sibling `rail-link-tooltip`); expanded, or outside a rail, it reveals nothing

## Props

- `href`: string (required) -- where the link goes
- `label`: string (required) -- the destination's full name
- `initials`: string (optional) -- shown as the icon without one, decorative
- `current`: boolean (default: false) -- this is the current page
- `icon`: Snippet (optional) -- decorative.
- `...restProps`: unknown -- additional attributes spread onto the `<a>`.
- Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed

## Usage

Give each link a full name and place it in its own list item. The initials are decorative. Mark the current destination with `current`.

```svelte
<script lang="ts">
  import RailLink from "./RailLink.svelte";
  import RailNav from "../RailNav/RailNav.svelte";
</script>

<RailNav
  label="Workspace"
  expanded={false}
  collapsible={false}
>
  <ul>
    <li>
      <RailLink
        href="#reports"
        label="Reports"
        initials="Re"
        current
      />
    </li>
    <li>
      <RailLink
        href="#projects"
        label="Projects"
        initials="Pr"
      />
    </li>
  </ul>
</RailNav>
```

## Keyboard Interactions

- Tab / Shift+Tab: move to the link
- Enter: follow it
- Escape: hide a revealed label, without closing a surrounding dialog or drawer

## ARIA

- The link's name is the label, in both states
- `aria-current="page"` when `current`
- The icon and the revealed copy are `aria-hidden="true"`

## When to Use

- A destination in a `rail-nav`, including the same list shown expanded in a `drawer`.

## When Not to Use

- A link in running text: write an `<a>`.
- A button that does something: use `icon-button` with a `tooltip`.

## Headless

This headless component renders a `<a>`. It ships no CSS, no icons and no text.

## Styles

The consumer provides all CSS styling. Hooks: `.rail-link[aria-current]`, `.rail-link-icon`, `.rail-link-label`, `.rail-link-tooltip`. The reference themes style them.

## Testing

- One link, named by the label, with the icon hidden from assistive technology
- `current` sets `aria-current="page"`

## Known limitations

- Not yet checked with a screen reader.
- Renders two elements, the link and its hidden revealed label, so put each in its own list item.

### Disabled links and link look-alikes

A link has no disabled state: the `disabled` attribute has no effect. Prefer not rendering an unavailable destination. When it must remain visible, set `aria-disabled="true"`, omit `href` (or guard every pointer and keyboard activation if the URL must remain), and use `tabindex="-1"` so it is not a misleading tab stop.

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
