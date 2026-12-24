# Grid

A CSS grid layout container with configurable columns and gap. This headless Svelte component renders a `<div>` with inline `display: grid` and a `grid-template-columns` value computed from a number (equal columns) or a custom CSS string.

## What it is

A headless Svelte 5 component that renders a single `<div>` element. Category: layout primitives.

## What it does

- Renders a `<div>` with the base class `grid` plus consumer `class`.
- When `columns` is a number, sets `grid-template-columns: repeat({columns}, minmax(0, 1fr))`.
- When `columns` is a string, uses it verbatim as `grid-template-columns`.
- Sets inline `display: grid` and `gap`.
- Sets `data-columns` for consumer CSS hooks.
- With `inlineStyle={false}`, writes no `style` attribute: sets `data-gap` beside `data-columns` (and `data-min-column-width`) for the consumer's stylesheet.
- Spreads `...restProps` onto the underlying `<div>`.

## When to use it

- Equal-width column layouts (e.g., a 12-column system).
- Bespoke layouts with custom track sizes (e.g., `200px 1fr 200px`).
- Card galleries with consistent gutters.

## When not to use it

- For one-axis stacking, use `FlexStack`.
- For variable-height items in newspaper-style columns, use `Masonry`.
- For top-level page skeletons, use `GrailLayout`.

## Props

- `class` — string, default `""`. CSS class appended to `grid`.
- `columns` — number | string, default `12`. Number of equal columns or a `grid-template-columns` value.
- `minColumnWidth` — string, optional CSS length. As many columns as fit, each at least this wide; wins over `columns`.
- `gap` — string, default `"1rem"`. Gap CSS value.
- `inlineStyle` — boolean, default `true`. `false` writes no `style` attribute; the layout is exposed as `data-*` for a strict Content Security Policy.
- `children` — `Snippet`, required. Grid items.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

### Equal 3-column grid

```svelte
<script lang="ts">
  import Grid from "./Grid.svelte";
</script>

<Grid
  columns={3}
  gap="1rem"
>
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</Grid>
```

### Custom track sizes

```svelte
<script lang="ts">
  import Grid from "./Grid.svelte";
</script>

<Grid
  columns="200px 1fr 200px"
  gap="1.5rem"
>
  <aside>Nav</aside>
  <main>Content</main>
  <aside>Meta</aside>
</Grid>
```

### Without a style attribute (strict Content Security Policy)

```svelte
<script lang="ts">
  import Grid from "./Grid.svelte";
</script>

<Grid
  inlineStyle={false}
  columns="cards"
  gap="md"
>
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</Grid>
```

Renders `<div class="grid" data-columns="cards" data-gap="md">` with no `style` attribute, so it works under a
`style-src` without `'unsafe-inline'`. `"cards"` is your stylesheet's name for the layout, which can say what
`minColumnWidth` cannot, such as a column limit and container-query breakpoints:

```css
:has(> .grid[data-columns="cards"]) {
  container-type: inline-size;
}
.grid[data-columns="cards"] {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}
@container (min-width: 40rem) {
  .grid[data-columns="cards"] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (min-width: 64rem) {
  .grid[data-columns="cards"] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.grid[data-gap="md"] {
  gap: var(--theme-space-md);
}
```

The same rules lay out a semantic list, `<ul class="grid" data-columns="cards" data-gap="md" role="list">`. See
`recipes/grid/without-style-attribute.html`.

## Accessibility

- Purely structural; no ARIA role or label.
- Note that visual order driven by `grid-template-areas` may diverge from DOM order; keep DOM order in sync with reading order for accessibility.

## Related components

- `FlexStack` — flex layout for single-axis stacking.
- `Masonry` — masonry layout for variable-height items.
- `GrailLayout` — full responsive layout skeleton.

## References

- MDN CSS Grid: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout

---

Lily™ and Lily Design System™ are trademarks.
