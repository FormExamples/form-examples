# ColorRadioInput

A headless bare `<input type="radio">` for one choice of a colour swatch, without a wrapping label. It carries the colour as `data-color` and the `--color-radio-input-color` custom property for consumer CSS, and its `label` names the colour in words.

## What it is

- Component: `ColorRadioInput`
- HTML element: `<input type="radio">`
- Role: native `radio`
- Category: form input (used inside `ColorRadioGroup`)

## What it does

- Renders a native radio input.
- Applies `aria-label` as the accessible name: the colour's name in words, so the choice never rests on colour alone (WCAG 1.4.1).
- Sets `data-color` and `--color-radio-input-color` from `color`, which is also the default `value`.
- Supports `name`, `value`, `checked`, and `disabled` via native attributes.
- Forwards any other attributes (e.g. `bind:group`, event handlers) onto the `<input>`.

## When to use it

- Inside a `ColorRadioGroup` when you want custom layout (cards, tiles, segmented buttons) where the visible label is rendered separately.
- When you need a bare radio element without a native `<label>` wrapper.

## When not to use it

- For a labeled radio with a visible text label — wrap a native `<input type="radio">` inside a `<label>` element, or use a different component.
- For multi-select — use a checkbox, `CheckboxInput`, or `CheckboxGroup`.
- For a toggle — use `SwitchButton`.

## How to use it

Import and place inside a `ColorRadioGroup`. Use the same `name` across radios to make them mutually exclusive.

```svelte
import ColorRadioInput from './ColorRadioInput.svelte';
```

## Props

- `class` (`className`): string, default `""`. CSS class appended to `color-radio-input`.
- `color`: string, required. The CSS colour, exposed as `data-color` and `--color-radio-input-color`.
- `label`: string, required. Accessible name via `aria-label`.
- `name`: string, optional. Radio group name for mutual exclusion.
- `value`: string, optional, default the colour. The value representing this option.
- `checked`: boolean, default `false`. Whether this radio is selected.
- `disabled`: boolean, default `false`. Whether this radio is disabled.
- `...restProps`: spread onto the `<input>`.

## Usage

### Single radio input

```svelte
<script lang="ts">
  import ColorRadioInput from "./ColorRadioInput.svelte";
</script>

<ColorRadioInput
  label="Blue"
  color="#005eb8"
  name="colour"
  value="blue"
/>
```

### Group of radios inside a ColorRadioGroup

```svelte
<script lang="ts">
  import ColorRadioGroup from "../ColorRadioGroup/ColorRadioGroup.svelte";
  import ColorRadioInput from "./ColorRadioInput.svelte";
</script>

<ColorRadioGroup label="Colour">
  <ColorRadioInput
    label="Blue"
    color="#005eb8"
    name="colour"
    value="blue"
    checked
  />
  <ColorRadioInput
    label="Green"
    color="#007f3b"
    name="colour"
    value="green"
  />
  <ColorRadioInput
    label="Red"
    color="#d5281b"
    name="colour"
    value="red"
  />
</ColorRadioGroup>
```

### Bind a group to state

```svelte
<script lang="ts">
  import ColorRadioGroup from "../ColorRadioGroup/ColorRadioGroup.svelte";
  import ColorRadioInput from "./ColorRadioInput.svelte";

  let colour = $state("blue");
</script>

<ColorRadioGroup label="Colour">
  <ColorRadioInput
    label="Blue"
    color="#005eb8"
    name="colour"
    value="blue"
    bind:group={colour}
  />
  <ColorRadioInput
    label="Green"
    color="#007f3b"
    name="colour"
    value="green"
    bind:group={colour}
  />
  <ColorRadioInput
    label="Red"
    color="#d5281b"
    name="colour"
    value="red"
    bind:group={colour}
  />
</ColorRadioGroup>
```

## Accessibility

- `aria-label` provides the accessible name since no visible `<label>` is rendered.
- Native `<input type="radio">` provides `role="radio"`, focus management, and Arrow-key selection when grouped by `name`.
- WCAG 2.2 AAA: consumer CSS must provide a visible focus indicator.

## Related components

- `ColorRadioGroup` — the `fieldset role="radiogroup"` container.
- `CheckboxInput`, `CheckboxGroup` — multi-select equivalents.
- `SegmentGroup` / `SegmentGroupItem` — button-styled exclusive choice.
- `SwitchButton` — on/off toggle.

---

Lily™ and Lily Design System™ are trademarks.
