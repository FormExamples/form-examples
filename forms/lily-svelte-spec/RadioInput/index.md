# RadioInput

A headless bare `<input type="radio">` without a wrapping label, for custom radio-group layouts where labels are positioned separately or provided by the container.

## What it is

- Component: `RadioInput`
- HTML element: `<input type="radio">`
- Role: native `radio`
- Category: form input (used inside `RadioGroup`)

## What it does

- Renders a native radio input.
- Applies `aria-label` as the accessible name.
- Supports `name`, `value`, `checked`, and `disabled` via native attributes.
- Forwards native input attributes and events such as `onchange`.

## When to use it

- Inside a `RadioGroup` when you want custom layout (cards, tiles, segmented buttons) where the visible label is rendered separately.
- When you need a bare radio element without a native `<label>` wrapper.

## When not to use it

- For multi-select — use a checkbox, `CheckboxInput`, or `CheckboxGroup`.
- For a toggle — use `SwitchButton`.

## Props

- `class` (`className`): string, default `""`. CSS class appended to `radio-input`.
- `label`: string, optional with a visible label. Accessible name via `aria-label`.
- `name`: string, optional. Radio group name for mutual exclusion.
- `value`: string, optional. The value representing this option.
- `checked`: boolean, default `false`. Whether this radio is selected.
- `disabled`: boolean, default `false`. Whether this radio is disabled.
- `...restProps`: spread onto the `<input>`.

## Usage

Give the options a shared `name` and distinct values. A native form reset restores the initial `checked` option. Set `defaultChecked` to override the reset choice. The browser submits the selected value with the form.

```svelte
<script lang="ts">
  import RadioGroup from "../RadioGroup/RadioGroup.svelte";
  import RadioInput from "./RadioInput.svelte";
  const options = [
    { value: "standard", label: "Standard" },
    { value: "express", label: "Express" },
    { value: "overnight", label: "Overnight" },
  ];
</script>

<form>
  <RadioGroup>
    <legend>Shipping speed</legend>
    {#each options as option (option.value)}
      <label>
        <RadioInput
          name="shipping"
          value={option.value}
          checked={option.value === "express"}
        />
        {option.label}
      </label>
    {/each}
  </RadioGroup>
  <button type="reset">Reset</button>
</form>
```

To drive the selection from parent state, pass `checked={choice === option.value}` and `onchange={() => (choice = option.value)}`. If you keep a separate `choice`, synchronise it when the form resets. Native reset does not fire a change event.

### Card-style custom layout

```svelte
<script lang="ts">
  import RadioGroup from "../RadioGroup/RadioGroup.svelte";
  import RadioInput from "./RadioInput.svelte";
</script>

<RadioGroup label="Plan">
  <div class="card">
    <RadioInput
      label="Free"
      name="plan"
      value="free"
    />
    <h3>Free</h3>
    <p>Basic features</p>
  </div>
  <div class="card">
    <RadioInput
      label="Pro"
      name="plan"
      value="pro"
    />
    <h3>Pro</h3>
    <p>All features</p>
  </div>
</RadioGroup>
```

### Disabled option

```svelte
<script lang="ts">
  import RadioInput from "./RadioInput.svelte";
</script>

<label
  ><RadioInput
    name="region"
    value="eu"
    disabled
  /> European Union</label
>
```

## Accessibility

- Give every option a visible label when possible. Use `label` to supply an accessible name when a visible label is unavailable.
- Native `<input type="radio">` provides `role="radio"`, focus management, and Arrow-key selection when grouped by `name`.
- WCAG 2.2 AAA: consumer CSS must provide a visible focus indicator.

## Related components

- `RadioGroup` — the `fieldset role="radiogroup"` container.
- `CheckboxInput`, `CheckboxGroup` — multi-select equivalents.
- `SegmentGroup` / `SegmentGroupItem` — button-styled exclusive choice.
- `SwitchButton` — on/off toggle.

---

Lily™ and Lily Design System™ are trademarks.
