# RailNav

RailNav is a named navigation rail that folds to icons and expands again.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders a `<nav>` named by `label`, with `data-state="expanded"` or `"compact"` for theme CSS
- With `collapsible` (the default), renders a fold button, `rail-nav-toggle`, before the content. Its text is `collapseLabel` while expanded and `expandLabel` while compact; it is the same element in both, so it keeps focus
- Compact, the button also reveals that text beside it on hover and keyboard focus
- `expanded` is the application's to read and set: to remember a preference, or to expand the rail and move focus into a search field
- The content is the consumer's: usually a list of `rail-link`s
- Handles no routing, breakpoint, storage or search

## Props

- `label`: string (required) -- accessible name of the navigation
- `expanded`: boolean (default: true) -- bindable. React and Solid: `expanded` with `onExpandedChange`, or `defaultExpanded`. Web Components: the `compact` attribute and a `lily-change` event. Blazor: `Expanded` with `ExpandedChanged`. Nunjucks and Alpine: see their docs
- `collapsible`: boolean (default: true) -- false renders no fold button, for a rail inside a `drawer`
- `expandLabel`: string (required while collapsible) -- the fold button's text while compact
- `collapseLabel`: string (required while collapsible) -- the fold button's text while expanded
- `icon`: slot (optional) -- the fold button's icon, decorative
- `children`: slot -- the list of rail links
- `...restProps`: unknown -- additional attributes spread onto the `<nav>`
- Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed

## Usage

```svelte
<RailNav
  label="Main"
  expandLabel="Expand navigation"
  collapseLabel="Collapse navigation"
  bind:expanded
>
  <ul>
    {#each destinations as destination}
      <li><RailLink {...destination} /></li>
    {/each}
  </ul>
</RailNav>
```

## Keyboard Interactions

- Tab / Shift+Tab: the fold button, then each link
- Enter / Space: fold or expand; focus stays on the button
- Escape: hide a revealed label, without closing a surrounding dialog or drawer

## ARIA

- `aria-label={label}` -- names the navigation landmark
- The fold button's name is its visible-or-visually-hidden text; no `aria-expanded`, because folding hides no content
- The revealed copy of a label is `aria-hidden="true"`: it repeats the name

## When to Use

- An application with a handful of top-level destinations used all day, on screens wide enough for a sidebar.

## When Not to Use

- A website's header navigation: use `navigation-menu`.
- Panels on one page: use `tab-bar`.
- A narrow screen: put the same list, expanded, in a `drawer`.

## Headless

This headless component renders a `<nav>`. It ships no CSS, no icons and no text.

## Styles

The consumer provides all CSS styling. Hooks: `.rail-nav[data-state]`, `.rail-nav-toggle`, `.rail-nav-toggle-icon`, `.rail-nav-toggle-label`, `.rail-nav-tooltip`. The reference themes style them.

## Testing

- The nav is named and carries `data-state`
- The button folds and expands, renames itself and keeps focus
- Setting `expanded` from outside changes the state
- Compact, a focused link reveals its label and Escape hides it

## Known limitations

- Not yet checked with a screen reader.
- Without script the rail stays as rendered: the links work, the fold button does nothing.
- On a touch screen a compact rail reveals no label; offer the expanded rail or a drawer there.

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
