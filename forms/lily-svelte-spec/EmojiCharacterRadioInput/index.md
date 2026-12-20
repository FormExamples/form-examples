# EmojiCharacterRadioInput

A headless bare `<input type="radio">` without a wrapping label, for custom emoji-character-radio-group layouts where labels are positioned separately or provided by the container.

## What it is

- Component: `EmojiCharacterRadioInput`
- HTML element: `<input type="radio">`
- Role: native `radio`
- Category: form input (used inside `EmojiCharacterRadioGroup`)

## What it does

- Renders a native radio input.
- Applies `aria-label` as the accessible name.
- Supports `name`, `value`, `checked`, and `disabled` via native attributes.
- Forwards native input attributes and events such as `onchange`.

## When to use it

- Inside a `EmojiCharacterRadioGroup` when you want custom layout (cards, tiles, segmented buttons) where the visible label is rendered separately.
- When you need a bare radio element without a native `<label>` wrapper.

## When not to use it

- For multi-select — use a checkbox, `CheckboxInput`, or `CheckboxGroup`.
- For a toggle — use `SwitchButton`.

## Props

- `class` (`className`): string, default `""`. CSS class appended to `emoji-character-radio-input`.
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
  import EmojiCharacterRadioGroup from "../EmojiCharacterRadioGroup/EmojiCharacterRadioGroup.svelte";
  import EmojiCharacterRadioInput from "./EmojiCharacterRadioInput.svelte";
  const options = [
    { value: "👍", label: "Thumbs up" },
    { value: "❤️", label: "Heart" },
    { value: "🎉", label: "Celebration" },
  ];
</script>

<form>
  <EmojiCharacterRadioGroup>
    <legend>Reaction</legend>
    {#each options as option (option.value)}
      <label>
        <EmojiCharacterRadioInput
          name="reaction"
          value={option.value}
          checked={option.value === "❤️"}
        />
        {option.value}
        {option.label}
      </label>
    {/each}
  </EmojiCharacterRadioGroup>
  <button type="reset">Reset</button>
</form>
```

To drive the selection from parent state, pass `checked={choice === option.value}` and `onchange={() => (choice = option.value)}`. If you keep a separate `choice`, synchronise it when the form resets. Native reset does not fire a change event.

## Accessibility

- Give every option a visible label when possible. Use `label` to supply an accessible name when a visible label is unavailable.
- Native `<input type="radio">` provides `role="radio"`, focus management, and Arrow-key selection when grouped by `name`.
- WCAG 2.2 AAA: consumer CSS must provide a visible focus indicator.

## Related components

- `EmojiCharacterRadioGroup` — the `fieldset role="radiogroup"` container.
- `CheckboxInput`, `CheckboxGroup` — multi-select equivalents.
- `SegmentGroup` / `SegmentGroupItem` — button-styled exclusive choice.
- `SwitchButton` — on/off toggle.

---

Lily™ and Lily Design System™ are trademarks.
