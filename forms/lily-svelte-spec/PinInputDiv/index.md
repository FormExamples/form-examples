# PinInputDiv

A headless PIN input that renders a group of single-character numeric inputs for PINs, verification codes, and one-time passwords (OTPs). Focus auto-advances on digit entry and retreats on Backspace.

## What it is

- Component: `PinInputDiv`
- HTML element: `<div role="group">` containing multiple `<input>` fields
- Role: `group`
- Category: segmented form input

## What it does

- Renders `length` (default 4) single-character `<input>` fields with `inputmode="numeric"` and `maxlength="1"`.
- Accepts only digits 0–9; non-numeric input is rejected.
- Auto-advances focus to the next field on digit entry.
- Backspace clears the current field or moves focus back and clears the previous field.
- Left / Right arrows move focus between fields.
- Paste a string of digits into any box to fill consecutive boxes from there. Extra digits beyond the last box are ignored. A paste containing letters leaves the current entry alone.
- `bind:value` combines entered digits in order. Clearing a middle box leaves later digits in their original positions. Assign a different code from the parent to replace the entry, or assign `""` to clear it.
- A form reset restores the initial digits up to the current length. Cancelling the reset keeps the current entry. Digits entered or cleared immediately after a reset take precedence over the initial digits.
- Names each digit input with the consumer's `digitLabel(position, length)` (for example `"Digit 2 of 4"`); each missing or blank digit name falls back to the group label.

## When to use it

- Two-factor authentication code entry (SMS, authenticator apps).
- Email verification codes.
- Secure PIN entry for checkout, unlock, or access flows.

## When not to use it

- For a single password field — use `PasswordInput` or `PasswordInputOrTextInputDiv`.
- For a long alphanumeric token — use `TextInput`.
- For a numeric quantity — use `NumberInput`.

## How to use it

Import, bind `value`, and pick a `length`.

```ts
import PinInputDiv from "./PinInputDiv.svelte";
```

## Props

- `class` (`className`): string, default `""`. CSS class appended to `pin-input-div`.
- `label` names the group. You can also use `aria-labelledby` to reference a visible heading.
- `digitLabel(position, length)` supplies a localized name for each box. Positions start at one.
- `length`: number, default `4`. Number of boxes. Increasing it adds empty boxes. Decreasing it discards trailing digits.
- `value`: string, default `""`. Combined digit string; bindable.
- `disabled`: boolean, default `false`. Disables all inputs.
- `...restProps`: spread onto the group `<div>`.

## Usage

### 4-digit PIN

```svelte
<script lang="ts">
  import PinInputDiv from "./PinInputDiv.svelte";

  let pin = $state("");
</script>

<PinInputDiv
  label="Enter PIN"
  bind:value={pin}
/>
```

### 6-digit verification code

```svelte
<script lang="ts">
  import PinInputDiv from "./PinInputDiv.svelte";

  let code = $state("");
</script>

<PinInputDiv
  label="Verification Code"
  length={6}
  bind:value={code}
/>
```

### Submit when complete

```svelte
<script lang="ts">
  import PinInputDiv from "./PinInputDiv.svelte";

  let code = $state("");
  $effect(() => {
    if (code.length === 6) {
      // call verify endpoint
    }
  });
</script>

<PinInputDiv
  label="One-time code"
  length={6}
  bind:value={code}
/>
```

### Disabled after submission

```svelte
<script lang="ts">
  import PinInputDiv from "./PinInputDiv.svelte";

  let code = $state("123456");
  let submitting = $state(true);
</script>

<PinInputDiv
  label="One-time code"
  length={6}
  bind:value={code}
  disabled={submitting}
/>
```

### Localized group label

```svelte
<script lang="ts">
  import PinInputDiv from "./PinInputDiv.svelte";
</script>

<PinInputDiv
  label="Código de verificación"
  digitLabel={(position, total) => `Dígito ${position} de ${total}`}
  length={6}
/>
```

## Accessibility

- `role="group"` with `aria-label` identifies the collection as a PIN entry group.
- Each digit input's `aria-label` is `digitLabel(position, length)` when the consumer supplies it, else the group `label`; the component has no English default, so the positional wording is localised by the consumer.
- `inputmode="numeric"` triggers a numeric soft keyboard on mobile devices.
- Keyboard: Backspace, Left / Right arrows, and digit entry behave as users expect.
- WCAG 2.2 AAA: consumer CSS must provide a visible focus indicator on each field.

## Related components

- `PasswordInput`, `PasswordInputOrTextInputDiv` — password fields.
- `NumberInput` — single numeric input.
- `TextInput` — arbitrary text input.

---

Lily™ and Lily Design System™ are trademarks.
