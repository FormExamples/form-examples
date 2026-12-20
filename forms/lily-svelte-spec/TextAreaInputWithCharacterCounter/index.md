# TextAreaInputWithCharacterCounter

The text area shows a running character count. A separate status announces the count after typing pauses. The default template uses only numbers and a slash.

## What it does

- Renders a wrapper `<div class="text-area-input-with-character-counter">`.
- Inside the wrapper: a `<textarea>` with `aria-label`, `aria-describedby` linking to the counter, and `maxlength={maxLength}`.
- A sibling `<span>` with a generated `id`, holding the reactive counter text (visible, `aria-hidden`) and a hidden `role="status"` that takes it after `announceDelay` ms of quiet; the text is derived from `counterTemplate`, `value.length`, and `maxLength`.
- Replaces `{count}` and `{max}` placeholders in `counterTemplate` with live values using Svelte 5 `$derived`.
- Binds `value` via `bind:value`.
- Spreads additional HTML attributes onto the wrapper `<div>`, not the text-area-input.

## When to use it

- Feedback forms, bio fields, tweet-style composers, and comment boxes with a character limit.
- Interfaces where the user benefits from real-time remaining-capacity feedback.
- Any situation where you want a text-area-input plus a baked-in counter without assembling them separately.

## When not to use it

- Don't use it when you don't need a counter — use `TextAreaInput`.
- Don't use it for single-line inputs — use `TextInput`.
- Don't use it when you need a standalone counter alongside another input — use `CharacterCounter`.
- Don't use it for search inputs — use `SearchInput` or `TextInputWithSearch`.

## How to use it

Import, pass `label`, `maxLength`, and bind `value`. Optionally provide a translated `counterTemplate` using the `{count}` and `{max}` placeholders.

## Props

When `label`, `inputId` and `labelledBy` are absent, `aria-label` or `aria-labelledby` names the control.

- `class` — string, optional. Extra CSS class appended to `text-area-input-with-character-counter` on the wrapper.
- Use `label` for the accessible name, `inputId` for a visible label with a matching `for`, or `labelledBy` to reference a heading.
- `value` — string, default `""`, bindable via `bind:value`. Resetting the form restores the initial text and updates both counts.
- `maxLength` — number, required. Maximum number of characters allowed.
- `counterTemplate` — string, default `"{count} / {max}"`. Each occurrence of `{count}` and `{max}` is replaced.
- `announceDelay` — milliseconds of quiet before the status changes, default 1000. Use zero for an immediate update.
- `rows` — number, optional. Visible rows.
- `placeholder` — string, optional. TextAreaInput placeholder text.
- `required` — boolean, default `false`. Whether the text-area-input is required.
- `disabled` — boolean, default `false`. Whether the text-area-input is disabled.
- `aria-describedby`, `aria-invalid` and `aria-errormessage` apply to the textarea. The counter stays linked alongside any additional description IDs. Other HTML attributes go to the wrapper.

## Usage

```svelte
<script lang="ts">
  import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter.svelte";

  let feedback = $state("");
</script>

<TextAreaInputWithCharacterCounter
  label="Feedback"
  maxLength={500}
  bind:value={feedback}
/>
```

```svelte
<script lang="ts">
  import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter.svelte";

  let bio = $state("");
</script>

<TextAreaInputWithCharacterCounter
  label="Bio"
  maxLength={160}
  rows={3}
  placeholder="Tell us about yourself"
  bind:value={bio}
/>
```

```svelte
<script lang="ts">
  import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter.svelte";

  let note = $state("");
</script>

<TextAreaInputWithCharacterCounter
  label="Remarque"
  maxLength={280}
  counterTemplate={"{count} sur {max} caractères"}
  bind:value={note}
/>
```

```svelte
<script lang="ts">
  import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter.svelte";

  let body = $state("");
  let required = $state(true);
</script>

<TextAreaInputWithCharacterCounter
  label="Message"
  maxLength={1000}
  rows={8}
  {required}
  bind:value={body}
/>
```

## Accessibility

- `aria-label` on the text-area-input provides its accessible name.
- `aria-describedby` on the text-area-input links it to the counter `<span>`.
- The counter's status is announced once per pause in typing, not per keystroke.
- `maxlength` on the text-area-input enforces the limit at the browser level.
- Consumers can fully translate the counter text by providing `counterTemplate`.

## Related components

- `TextAreaInput` — the same underlying element without a counter.
- `CharacterCounter` — standalone counter for pairing with other inputs.
- `TextInput` — single-line equivalent.
- `Field` — provides a visible label/hint/error wrapper.

---

Lily™ and Lily Design System™ are trademarks.
