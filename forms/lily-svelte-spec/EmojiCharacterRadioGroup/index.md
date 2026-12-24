# EmojiCharacterRadioGroup

A headless fieldset that groups related radio buttons under the ARIA `radiogroup` role. Renders a `<fieldset role="radiogroup" aria-label="…">` so screen readers announce the group name and its options as a related set.

## What it is

- Component: `EmojiCharacterRadioGroup`
- HTML element: `<fieldset>`
- Role: `radiogroup`
- Category: grouped form control container

## What it does

- Renders a `<fieldset>` with `role="radiogroup"` and an optional `aria-label`.
- Renders its children — typically `EmojiCharacterRadioInput` elements or native `<input type="radio">` wrapped in `<label>`.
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
import EmojiCharacterRadioGroup from "./EmojiCharacterRadioGroup.svelte";
```

## Props

- `class` (`className`): string, default `""`. CSS class appended to `emoji-character-radio-group`.
- `label`: string, optional when a legend or `aria-labelledby` names the group.
- `children`: Snippet, required. Radio inputs and their labels.
- `...restProps`: spread onto the `<fieldset>`.

## Usage

Place a visible `<legend>` first to name the group. Give each `EmojiCharacterRadioInput` a visible label and the same `name`. Use a different name for each independent set in the form.

```svelte
<script lang="ts">
  import EmojiCharacterRadioGroup from "./EmojiCharacterRadioGroup.svelte";
  import EmojiCharacterRadioInput from "../EmojiCharacterRadioInput/EmojiCharacterRadioInput.svelte";
  const options = [
    { value: "👍", label: "Thumbs up" },
    { value: "❤️", label: "Heart" },
    { value: "🎉", label: "Celebration" },
  ];
</script>

<EmojiCharacterRadioGroup>
  <legend>Reaction</legend>
  {#each options as option (option.value)}
    <label>
      <EmojiCharacterRadioInput
        name="reaction"
        value={option.value}
        checked={option.value === options[0].value}
      />
      <span aria-hidden="true">{option.value}</span>
      {option.label}
    </label>
  {/each}
</EmojiCharacterRadioGroup>
```

### Binding a selected value

For two-way binding, use Svelte's `bind:group` on native inputs. The fieldset groups the choices and has no bindable value.

```svelte
<script lang="ts">
  import EmojiCharacterRadioGroup from "./EmojiCharacterRadioGroup.svelte";
  const options = [
    { value: "👍", label: "Thumbs up" },
    { value: "❤️", label: "Heart" },
    { value: "🎉", label: "Celebration" },
  ];
  let choice = $state("👍");
</script>

<EmojiCharacterRadioGroup>
  <legend>Reaction</legend>
  {#each options as option (option.value)}
    <label>
      <input
        type="radio"
        name="reaction"
        value={option.value}
        bind:group={choice}
      />
      <span aria-hidden="true">{option.value}</span>
      {option.label}
    </label>
  {/each}
</EmojiCharacterRadioGroup>
```

### Disabled group

Pass `disabled` to the group to disable its options together. Disabled options are omitted from the submitted form data.

```svelte
<script lang="ts">
  import EmojiCharacterRadioGroup from "./EmojiCharacterRadioGroup.svelte";
</script>

<EmojiCharacterRadioGroup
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
</EmojiCharacterRadioGroup>
```

## Accessibility

- `role="radiogroup"` + `aria-label` announces the group's purpose.
- Native `<fieldset>` with same-named `<input type="radio">` children provides built-in mutual exclusion and roving tab-stop behavior (Arrow keys move selection; Tab enters / exits the group).
- A `<legend>` inside the group gives it a visible name. Use `aria-labelledby` for an existing heading or `label` for a name without visible text.

## Related components

- `EmojiCharacterRadioInput` — a single bare `<input type="radio">` for use inside the group.
- `CheckboxGroup` — multi-select equivalent.
- `SegmentGroup` / `SegmentGroupItem` — button-styled segmented alternative.
- `Select` + `Option` — dropdown alternative.
- `Fieldset` — generic field grouping with a `<legend>`.

---

Lily™ and Lily Design System™ are trademarks.
