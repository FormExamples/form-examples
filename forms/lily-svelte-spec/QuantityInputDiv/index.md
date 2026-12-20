# QuantityInputDiv

A quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md P29-T8). The canonical contract is
`components/quantity-input-div/index.md`.

## Props

- `class`: string (optional) -- CSS class appended to `quantity-input-div`
- `label` names the group. You can also reference a visible heading with `aria-labelledby`.
- `magnitudeLabel`: string (required) -- the number input's label
- `unitLabel`: string (required when there is more than one unit) -- the unit select's label
- `units`: units (required) -- `{ value, label, min?, max?, step? }`, the first the default; the number takes the chosen unit's limits
- `bind:magnitude`, `bind:unit`: string -- the number as typed and the unit chosen; two-way
- `name`: string (optional) -- base name for `-magnitude` and `-unit`

## Form submission

With `name="weight"`, the form sends `weight-magnitude` and `weight-unit`. The unit is a hidden field when there is only one choice. Set `form` to the id of a separate form to associate both fields with it.

Changing the unit updates the limits and leaves the number as entered. If the chosen unit disappears, the first remaining unit becomes the displayed, bound and submitted unit. The component does no conversion. If you need to keep the same physical quantity, update the amount and unit together.

A reset restores the starting amount and unit, using the first available unit if needed. Cancelling the reset preserves the edit. Editing one field immediately after a reset keeps that edit while the other field resets.

## Usage

```svelte
<script lang="ts">
  import QuantityInputDiv from "./QuantityInputDiv.svelte";
  const units = [
    { value: "kg", label: "kilograms", step: 0.1 },
    { value: "[lb_av]", label: "pounds", step: 0.1 },
  ];
  let magnitude = $state("");
  let unit = $state("kg");
</script>

<QuantityInputDiv
  name="weight"
  label="Weight"
  magnitudeLabel="Amount"
  unitLabel="Unit"
  {units}
  bind:magnitude
  bind:unit
/>
```
