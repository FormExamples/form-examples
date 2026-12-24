# FiveStarRatingRadioGroup

A headless fieldset that groups related radio buttons under the ARIA `radiogroup` role. Renders a `<fieldset role="radiogroup" aria-label="…">` so screen readers announce the group name and its options as a related set.

## What it is

- Component: `FiveStarRatingRadioGroup`
- HTML element: `<fieldset>`
- Role: `radiogroup`
- Category: grouped form control container

## What it does

- Renders a `<fieldset>` with `role="radiogroup"` and an optional `aria-label`.
- Renders its children — typically `FiveStarRatingRadioInput` elements or native `<input type="radio">` wrapped in `<label>`.
- Does no state management; selection is handled by native radio behavior (same `name` attribute makes the radios mutually exclusive).

## When to use it

- Any mutually exclusive choice from a small, visible set of options (size, shipping method, preference).
- When you want a named group that assistive tech announces as a whole.

## When not to use it

- For a dropdown of options — use `Select` + `Option`.
- For a button-style segmented control — use `SegmentGroup` + `SegmentGroupItem`.
- For multi-select — use `CheckboxGroup`.
- For a single toggle — use `SwitchButton`.

## How to use it

Import and wrap radios — each with the same `name` — inside.

```ts
import FiveStarRatingRadioGroup from "./FiveStarRatingRadioGroup.svelte";
```

## Props

- `class` (`className`): string, default `""`. CSS class appended to `five-star-rating-radio-group`.
- `label`: string, optional when a legend or `aria-labelledby` names the group.
- `children`: Snippet, required. Radio inputs and their labels.
- `...restProps`: spread onto the `<fieldset>`.

## Usage

Place a visible `<legend>` first to name the group. Give each `FiveStarRatingRadioInput` a visible label and the same `name`. Use a different name for each independent set in the form.

```svelte
<script lang="ts">
  import FiveStarRatingRadioGroup from "./FiveStarRatingRadioGroup.svelte";
  import FiveStarRatingRadioInput from "../FiveStarRatingRadioInput/FiveStarRatingRadioInput.svelte";
  const options = [
    { value: "1", label: "1 star" },
    { value: "2", label: "2 stars" },
    { value: "3", label: "3 stars" },
    { value: "4", label: "4 stars" },
    { value: "5", label: "5 stars" },
  ];
</script>

<FiveStarRatingRadioGroup>
  <legend>Rate the workshop</legend>
  {#each options as option (option.value)}
    <label>
      <FiveStarRatingRadioInput
        name="rating"
        value={option.value}
        checked={option.value === options[0].value}
      />
      {option.label}
    </label>
  {/each}
</FiveStarRatingRadioGroup>
```

### Binding a selected value

For two-way binding, use Svelte's `bind:group` on native inputs. The fieldset groups the choices and has no bindable value.

```svelte
<script lang="ts">
  import FiveStarRatingRadioGroup from "./FiveStarRatingRadioGroup.svelte";
  const options = [
    { value: "1", label: "1 star" },
    { value: "2", label: "2 stars" },
    { value: "3", label: "3 stars" },
    { value: "4", label: "4 stars" },
    { value: "5", label: "5 stars" },
  ];
  let choice = $state("1");
</script>

<FiveStarRatingRadioGroup>
  <legend>Rate the workshop</legend>
  {#each options as option (option.value)}
    <label>
      <input
        type="radio"
        name="rating"
        value={option.value}
        bind:group={choice}
      />
      {option.label}
    </label>
  {/each}
</FiveStarRatingRadioGroup>
```

### Disabled group

Pass `disabled` to the group to disable its options together. Disabled options are omitted from the submitted form data.

```svelte
<script lang="ts">
  import FiveStarRatingRadioGroup from "./FiveStarRatingRadioGroup.svelte";
</script>

<FiveStarRatingRadioGroup
  label="Region"
  disabled
>
  <label
    ><input
      type="radio"
      name="region"
      value="eu"
    /> EU</label
  >
  <label
    ><input
      type="radio"
      name="region"
      value="us"
    /> US</label
  >
</FiveStarRatingRadioGroup>
```

## Accessibility

- `role="radiogroup"` + `aria-label` announces the group's purpose.
- Native `<fieldset>` with same-named `<input type="radio">` children provides built-in mutual exclusion and roving tab-stop behavior (Arrow keys move selection; Tab enters / exits the group).
- A `<legend>` inside the group gives it a visible name. Use `aria-labelledby` for an existing heading or `label` for a name without visible text.

## Related components

- `FiveStarRatingRadioInput` — a single bare `<input type="radio">` for use inside the group.
- `CheckboxGroup` — multi-select equivalent.
- `SegmentGroup` / `SegmentGroupItem` — button-styled segmented alternative.
- `Select` + `Option` — dropdown alternative.
- `Fieldset` — generic field grouping with a `<legend>`.

---

Lily™ and Lily Design System™ are trademarks.
