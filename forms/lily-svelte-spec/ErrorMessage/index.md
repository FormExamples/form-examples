# ErrorMessage

A single error message that announces itself to screen readers. Renders `<p role="alert">`, which creates an implicit assertive live region.

## What it is

`ErrorMessage` is a minimal paragraph with `role="alert"`. The alert role requests an assertive announcement when the message changes.

## What it does

- Renders `<p class="error-message" role="alert">` with the supplied children.
- Forwards `restProps` onto the `<p>`.

## When to use it

- Inline form field errors shown below an input.
- Per-field validation feedback after a submit attempt.
- Any transient error text that should be announced immediately.

## When not to use it

- For a summary of all form errors. Use `ErrorSummary` instead.
- For static, always-visible error text that should not be announced. Use a plain `<p>`.
- For long-lived error banners. Use `Alert` with `Banner` or a `Notification`.

## How to use it

Keep the alert available and update its text when validation finds an error.

```svelte
<script lang="ts">
  import ErrorMessage from "./ErrorMessage.svelte";
  let error = $state("");
</script>

<ErrorMessage>{error}</ErrorMessage>
```

## Props

| Prop       | Type      | Default  | Description                              |
| ---------- | --------- | -------- | ---------------------------------------- |
| `class`    | `string`  | `""`     | CSS class appended to the base class.    |
| `children` | `Snippet` | required | Error message content.                   |
| `...rest`  | `unknown` | —        | Additional HTML attributes on the `<p>`. |

## Usage

Keep the alert mounted so its text can change when validation runs. Only point `aria-errormessage` at it while the field is invalid.

```svelte
<script lang="ts">
  import ErrorMessage from "./ErrorMessage.svelte";
  import TextInput from "../TextInput/TextInput.svelte";
  const errorId = $props.id();
  let title = $state("");
  let checked = $state(false);
  const invalid = $derived(checked && !title.trim());
</script>

<label
  >Title <TextInput
    bind:value={title}
    required
    aria-invalid={invalid}
    aria-errormessage={invalid ? errorId : undefined}
  /></label
>
<button
  type="button"
  onclick={() => (checked = true)}>Check title</button
>
<ErrorMessage id={errorId}>{invalid ? "Enter a title" : ""}</ErrorMessage>
```

### 1. Inline error message

```svelte
<script lang="ts">
  import ErrorMessage from "./ErrorMessage.svelte";
</script>

<ErrorMessage>Password is required</ErrorMessage>
```

### 2. Dynamic message

```svelte
<script lang="ts">
  import ErrorMessage from "./ErrorMessage.svelte";
  let error = $state("Enter your email address");
</script>

<ErrorMessage>{error}</ErrorMessage>
```

### 3. Associated with an input via `aria-errormessage`

```svelte
<script lang="ts">
  import ErrorMessage from "./ErrorMessage.svelte";
  const errorId = $props.id();
  let email = $state("");
  const error = $derived(email.trim() ? "" : "Enter your email address");
</script>

<label
  >Email <input
    type="email"
    bind:value={email}
    aria-invalid={!!error}
    aria-errormessage={error ? errorId : undefined}
  /></label
><ErrorMessage id={errorId}>{error}</ErrorMessage>
```

### 4. Multiple field errors

```svelte
<script lang="ts">
  import ErrorMessage from "./ErrorMessage.svelte";
  const errors = { title: "Enter a title", reference: "Enter a reference" };
</script>

{#each Object.entries(errors) as [field, msg]}
  {#if msg}
    <ErrorMessage id={`${field}-error`}>{msg}</ErrorMessage>
  {/if}
{/each}
```

### 5. Formatted content

```svelte
<script lang="ts">
  import ErrorMessage from "./ErrorMessage.svelte";
</script>

<ErrorMessage>
  Passwords must be at least <strong>8 characters</strong>.
</ErrorMessage>
```

## Accessibility

- `role="alert"` creates an implicit `aria-live="assertive"` region.
- Clear the error text when the field is valid again.
- Pair with `aria-invalid` and `aria-errormessage` on the associated input for robust form error semantics.

## Related components

- `ErrorSummary` — consolidated summary of all form errors.
- `Field` — includes a built-in error paragraph with `role="alert"`.
- `Alert` — generic status message.
- `Hint` — non-error helper text.

---

Lily™ and Lily Design System™ are trademarks.
