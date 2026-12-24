# PasswordInputOrTextInputDiv

A headless password input with an optional show/hide toggle button. The wrapper `<div>` contains an `<input>` whose `type` dynamically switches between `"password"` and `"text"`, plus a toggle button with `aria-pressed` state.

The password is hidden again when you remove the toggle, set `disabled`, or reset the native form. A form reset also clears the input and its binding. Cancelling the reset preserves the value and visibility. Keep the toggle label stable so that `aria-pressed` communicates whether the password is visible.

## What it is

- Component: `PasswordInputOrTextInputDiv`
- HTML element: `<div>` containing `<input>` and an optional `<button>`
- Role: wrapper div + native input + toggle button
- Category: form input with visibility toggle

## What it does

- Renders a single input field that swaps between obscured and visible text.
- Renders a toggle `<button>` with `aria-label` and `aria-pressed` reflecting visibility.
- Maintains internal `visible` state; toggle is controlled by the component, not a prop.
- Always applies `autocomplete="current-password"` on the input for password-manager support.
- Supports `bind:value` on the wrapper to two-way bind the password value.
- Allows hiding the toggle via `showToggle={false}`.

## When to use it

- Sign-in and password-entry forms where users benefit from verifying typed characters.
- Mobile or touch contexts where typo rates are high.
- Any time you want the equivalent of `PasswordInput` plus a reveal affordance.

## When not to use it

- When the reveal affordance is prohibited by policy — use `PasswordInput` instead.
- For PINs / OTPs — use `PinInputDiv`.
- For non-password text entry — use `TextInput`.

## How to use it

Bind a string `value` and provide localized text for both `label` and `toggleLabel`.

## Props

- `class` (`className`): string, default `""`. CSS class appended to `password-input-or-text-input-div`.
- `label` supplies the accessible name via `aria-label` when there is no visible label.
- `inputId` links the input to a visible `<label for>`. Use `labelledBy` to reference other visible text. When these props and `label` are absent, the input uses the wrapper’s `aria-label` or `aria-labelledby`.
- `value`: string, default `""`. Bindable.
- `showToggle`: boolean, default `true`. Whether to render the show/hide button.
- `toggleLabel`: string, required. Accessible label for the toggle button (also its visible text).
- `required`: boolean, default `false`.
- `disabled`: boolean, default `false`.
- `aria-describedby`, `aria-invalid` and `aria-errormessage` apply to the control. Other HTML attributes go to the wrapper.

## Usage

### Default with toggle

```svelte
<script lang="ts">
  import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv.svelte";

  let password = $state("");
</script>

<PasswordInputOrTextInputDiv
  label="Password"
  toggleLabel="Show password"
  bind:value={password}
/>
```

### Without the toggle

```svelte
<script lang="ts">
  import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv.svelte";

  let password = $state("");
</script>

<PasswordInputOrTextInputDiv
  label="Password"
  toggleLabel="Show password"
  bind:value={password}
  showToggle={false}
/>
```

### Localized toggle label

```svelte
<script lang="ts">
  import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv.svelte";

  let password = $state("");
</script>

<PasswordInputOrTextInputDiv
  label="Mot de passe"
  bind:value={password}
  toggleLabel="Afficher le mot de passe"
/>
```

### Required and disabled variants

```svelte
<script lang="ts">
  import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv.svelte";

  let password = $state("");
</script>

<PasswordInputOrTextInputDiv
  label="Password"
  toggleLabel="Show password"
  bind:value={password}
  required
/>
<PasswordInputOrTextInputDiv
  label="Password"
  toggleLabel="Show password"
  value="••••••••"
  disabled
/>
```

### In a sign-in form

```svelte
<script lang="ts">
  import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv.svelte";

  let password = $state("");
  function signIn(e: SubmitEvent) {
    e.preventDefault(); /* auth */
  }
</script>

<form onsubmit={signIn}>
  <PasswordInputOrTextInputDiv
    label="Password"
    toggleLabel="Show password"
    bind:value={password}
    required
  />
  <button type="submit">Sign in</button>
</form>
```

## Accessibility

- `aria-label` on the `<input>` names the field.
- `aria-label` + `aria-pressed` on the toggle button communicate its purpose and current state.
- Toggling updates `aria-pressed` so screen readers announce the new state.
- WCAG 2.2 AAA: consumer CSS must provide a visible focus indicator for both the input and the toggle button.

## Related components

- `PasswordInput` — plain password field with no toggle.
- `PinInputDiv` — segmented PIN / OTP entry.
- `TextInput` — standard text input.
- `Field`, `Label`, `Hint`, `ErrorMessage` — labeling and messaging wrappers.

---

Lily™ and Lily Design System™ are trademarks.
