# MentionsInput

A text input with at-mention autocomplete suggestions. This headless Svelte component pairs an `<input role="combobox">` with a suggestions panel that consumers fill (typically with a Listbox).

## What it is

A headless Svelte 5 component inspired by [Ant Design Mentions](https://ant.design/components/mentions). Type the trigger character to open suggestions. Provide the list and filter it with `onQuery`.

## What it does

- Renders a `<div class="mentions-input">` wrapping an `<input class="mentions-input-control" type="text" role="combobox">`.
- Applies `aria-haspopup="listbox"`, `aria-expanded`, `aria-autocomplete="list"`, and `aria-label`.
- Renders a `<div class="mentions-input-suggestions">` panel hidden when not expanded.
- Exposes `data-trigger-char` for consumer logic.
- Forwards `oninput` and spreads `...restProps`.

## When to use it

- Comments, posts, or chat where users mention people, channels, or tags.
- Any text field that benefits from inline autocomplete tied to a trigger character.

## When not to use it

- For plain text input, use `TextInput` or `TextAreaInput`.
- For tag selection, use `TagInputDiv`.

## Props

When `label`, `inputId` and `labelledBy` are absent, `aria-label` or `aria-labelledby` names the control.

- `class` — string, default `""`. CSS class appended to `mentions-input`.
- `label` — accessible name when a visible label is absent.
- `inputId` — ID of the inner input for a visible `<label for>`.
- `labelledBy` — ID of an element that names the inner input via `aria-labelledby`.
- `value` — bindable string, default `""`. A form reset restores the initial text.
- `triggerChar` — string, default `"@"`. Character that opens suggestions.
- `expanded` — bindable boolean, default `false`. Resetting the form, replacing a queried draft, or disabling the field closes suggestions. A new edit immediately after reset takes precedence, even when the text matches the initial value.
- `onQuery` — receives the query after the trigger.
- `onSelect` — receives the selected option’s `data-value`, or its text if omitted. Supply the value without the trigger.
- `placeholder` — string, optional.
- `disabled` — boolean, default `false`.
- `oninput` — `(event: Event) => void`, optional.
- `children` — `Snippet`, optional. Suggestions panel content.
- `aria-describedby`, `aria-invalid` and `aria-errormessage` apply to the control. Other HTML attributes go to the wrapper.

## Usage

```svelte
<script lang="ts">
  import MentionsInput from "./MentionsInput.svelte";

  let value = $state("");
  let expanded = $state(false);
</script>

<MentionsInput
  label="Comment"
  bind:value
  bind:expanded
  placeholder="Type @ to mention"
>
  <ul
    role="listbox"
    aria-label="People"
  >
    <li
      role="option"
      data-value="alice"
      aria-selected="false"
    >
      @alice
    </li>
  </ul>
</MentionsInput>
```

## Accessibility

- `<input role="combobox">` with `aria-haspopup="listbox"`, `aria-expanded`, and `aria-autocomplete="list"`.
- Arrow keys move the highlight with `aria-activedescendant`. Focus stays on the input. Enter inserts a mention and Escape dismisses the suggestions.

## Related components

- `Combobox` — generic text-with-list combobox.
- `TextInput`, `TextAreaInput` — plain text inputs.
- `Listbox` — selectable list often used as the suggestions panel.

## References

- Ant Design Mentions: https://ant.design/components/mentions
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

---

Lily™ and Lily Design System™ are trademarks.
