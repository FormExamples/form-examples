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
- Forwards native input attributes and events such as `onchange`.

## When to use it

- Inside a `ColorRadioGroup` when you want custom layout (cards, tiles, segmented buttons) where the visible label is rendered separately.
- When you need a bare radio element without a native `<label>` wrapper.

## When not to use it

- For multi-select — use a checkbox, `CheckboxInput`, or `CheckboxGroup`.
- For a toggle — use `SwitchButton`.

## Props

- `class` (`className`): string, default `""`. CSS class appended to `color-radio-input`.
- `color`: string, required. The CSS colour, exposed as `data-color` and `--color-radio-input-color`.
- `label`: string, optional with a visible label. Accessible name via `aria-label`.
- `name`: string, optional. Radio group name for mutual exclusion.
- `value`: string, optional, default the colour. The value representing this option.
- `checked`: boolean, default `false`. Whether this radio is selected.
- `disabled`: boolean, default `false`. Whether this radio is disabled.
- `...restProps`: spread onto the `<input>`.

## Usage

Give the options a shared `name` and distinct values. A native form reset restores the initial `checked` option. Set `defaultChecked` to override the reset choice. The browser submits the selected value with the form.

```svelte
<script lang="ts">
  import ColorRadioGroup from "../ColorRadioGroup/ColorRadioGroup.svelte";
  import ColorRadioInput from "./ColorRadioInput.svelte";
  const options = [
    { value: "#005eb8", label: "Blue" },
    { value: "#007f3b", label: "Green" },
    { value: "#702082", label: "Purple" },
  ];
</script>

<form>
  <ColorRadioGroup>
    <legend>Cover colour</legend>
    {#each options as option (option.value)}
      <label>
        <ColorRadioInput
          name="cover"
          color={option.value}
          checked={option.value === "#007f3b"}
        />
        {option.label}
      </label>
    {/each}
  </ColorRadioGroup>
  <button type="reset">Reset</button>
</form>
```

To drive the selection from parent state, pass `checked={choice === option.value}` and `onchange={() => (choice = option.value)}`. If you keep a separate `choice`, synchronise it when the form resets. Native reset does not fire a change event.

## Accessibility

- Give every option a visible label when possible. Use `label` to supply an accessible name when a visible label is unavailable.
- Native `<input type="radio">` provides `role="radio"`, focus management, and Arrow-key selection when grouped by `name`.
- WCAG 2.2 AAA: consumer CSS must provide a visible focus indicator.

## Related components

- `ColorRadioGroup` — the `fieldset role="radiogroup"` container.
- `CheckboxInput`, `CheckboxGroup` — multi-select equivalents.
- `SegmentGroup` / `SegmentGroupItem` — button-styled exclusive choice.
- `SwitchButton` — on/off toggle.

---

Lily™ and Lily Design System™ are trademarks.
