# Figure

A container for graphical content such as charts, diagrams, illustrations, and data visualisations. Renders `<figure role="img">` with an accessible label.

## What it is

`Figure` is a structural wrapper around the native `<figure>` element, adding `role="img"` and a required `aria-label`. It does not supply any chart or visualisation — consumers provide SVG, canvas, or any other visual content as children.

## What it does

- Renders `<figure class="figure" role="img" aria-label={label}>`.
- Forwards `restProps` onto the `<figure>`.

## When to use it

- Dashboards, reports, and analytics screens where a labelled figure is needed.
- Any graphical region that should be announced to assistive technology as a single image.
- Wrapping bespoke chart components with proper `aria-label` semantics.

## When not to use it

- When a chart contains controls or links that people need to navigate individually. Use a native `<figure>` with a `Caption` for that content.
- When the content is purely decorative. Add `aria-hidden="true"` to a plain `<figure>`.
- For responsive photographs with alt text. Use `FeaturePhoto` or `Image`.

## How to use it

Pass the visualization content as children and a descriptive `label`.

```svelte
<script lang="ts">
  import Figure from "./Figure.svelte";
</script>

<Figure label="Monthly revenue for 2026">
  <canvas
    width="480"
    height="240"
  ></canvas>
</Figure>
```

## Props

| Prop       | Type      | Default  | Description                                    |
| ---------- | --------- | -------- | ---------------------------------------------- |
| `class`    | `string`  | `""`     | CSS class appended to the base class.          |
| `label`    | `string`  | required | Accessible description via `aria-label`.       |
| `children` | `Snippet` | required | Figure content (SVG, canvas, component, etc.). |
| `...rest`  | `unknown` | —        | Additional HTML attributes on the `<figure>`.  |

## Usage

Describe the main finding in `label`. For additional visible context, place `Caption` last and connect its ID with `aria-describedby`.

```svelte
<script lang="ts">
  import Figure from "./Figure.svelte";
  import Caption from "../Caption/Caption.svelte";
</script>

<Figure
  label="Orders rose from 12 to 18"
  aria-describedby="orders-caption"
>
  <svg
    viewBox="0 0 100 50"
    aria-hidden="true"
  >
    <rect
      x="10"
      y="20"
      width="30"
      height="30"
    />
    <rect
      x="60"
      y="5"
      width="30"
      height="45"
    />
  </svg>
  <Caption id="orders-caption">January and February totals</Caption>
</Figure>
```

### Localized label

```svelte
<script lang="ts">
  import Figure from "./Figure.svelte";
</script>

<Figure
  lang="fr"
  label="Les ventes ont doublé en mars"
>
  <canvas
    width="480"
    height="240"
  ></canvas>
</Figure>
```

## Accessibility

- `role="img"` tells assistive technology to treat the figure as a single image.
- `aria-label` provides a concise description; use longer explanations with `aria-describedby` if needed.
- If the content has meaningful text, consider whether `role="img"` is still appropriate or whether you should omit it so individual elements remain accessible.

## Related components

- `Caption` — caption for a table or figure element.
- `GraphicBlock` — richer wrapper with title, description, notes, and ARIA description.
- `FeaturePhoto`, `Image` — photographic content.
- `Sparkline`, `Chart` components — chart primitives suitable as children.

---

Lily™ and Lily Design System™ are trademarks.
