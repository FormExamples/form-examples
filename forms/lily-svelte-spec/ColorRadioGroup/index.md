# ColorRadioGroup

A headless fieldset that groups related radio buttons under the ARIA `radiogroup` role. Renders a `<fieldset role="radiogroup" aria-label="…">` so screen readers announce the group name and its options as a related set.

## What it is

- Component: `ColorRadioGroup`
- HTML element: `<fieldset>`
- Role: `radiogroup`
- Category: grouped form control container

## What it does

- Renders a `<fieldset>` with `role="radiogroup"` and an optional `aria-label`.
- Renders its children — typically `ColorRadioInput` elements or native `<input type="radio">` wrapped in `<label>`.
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
import ColorRadioGroup from "./ColorRadioGroup.svelte";
```

## Props

- `class` (`className`): string, default `""`. CSS class appended to `color-radio-group`.
- `label`: string, optional when a legend or `aria-labelledby` names the group.
- `children`: Snippet, required. Radio inputs and their labels.
- `...restProps`: spread onto the `<fieldset>`.

## Usage

Place a visible `<legend>` first to name the group. Give each `ColorRadioInput` a visible label and the same `name`. Use a different name for each independent set in the form.

```svelte
<script lang="ts">
  import ColorRadioGroup from "./ColorRadioGroup.svelte";
  import ColorRadioInput from "../ColorRadioInput/ColorRadioInput.svelte";
  const options = [
    { value: "#005eb8", label: "Blue" },
    { value: "#007f3b", label: "Green" },
    { value: "#702082", label: "Purple" },
  ];
</script>

<ColorRadioGroup>
  <legend>Cover colour</legend>
  {#each options as option (option.value)}
    <label>
      <ColorRadioInput
        name="cover"
        color={option.value}
        checked={option.value === options[0].value}
      />
      {option.label}
    </label>
  {/each}
</ColorRadioGroup>
```

### Binding a selected value

For two-way binding, use Svelte's `bind:group` on native inputs. The fieldset groups the choices and has no bindable value.

```svelte
<script lang="ts">
  import ColorRadioGroup from "./ColorRadioGroup.svelte";
  const options = [
    { value: "#005eb8", label: "Blue" },
    { value: "#007f3b", label: "Green" },
    { value: "#702082", label: "Purple" },
  ];
  let choice = $state("#005eb8");
</script>

<ColorRadioGroup>
  <legend>Cover colour</legend>
  {#each options as option (option.value)}
    <label>
      <input
        type="radio"
        name="cover"
        value={option.value}
        bind:group={choice}
      />
      {option.label}
    </label>
  {/each}
</ColorRadioGroup>
```

### Disabled group

Pass `disabled` to the group to disable its options together. Disabled options are omitted from the submitted form data.

```svelte
<script lang="ts">
  import ColorRadioGroup from "./ColorRadioGroup.svelte";
</script>

<ColorRadioGroup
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
</ColorRadioGroup>
```

## Accessibility

- `role="radiogroup"` + `aria-label` announces the group's purpose.
- Native `<fieldset>` with same-named `<input type="radio">` children provides built-in mutual exclusion and roving tab-stop behavior (Arrow keys move selection; Tab enters / exits the group).
- A `<legend>` inside the group gives it a visible name. Use `aria-labelledby` for an existing heading or `label` for a name without visible text.

## Related components

- `ColorRadioInput` — a single bare `<input type="radio">` for use inside the group.
- `CheckboxGroup` — multi-select equivalent.
- `SegmentGroup` / `SegmentGroupItem` — button-styled segmented alternative.
- `Select` + `Option` — dropdown alternative.
- `Fieldset` — generic field grouping with a `<legend>`.

---

Lily™ and Lily Design System™ are trademarks.
