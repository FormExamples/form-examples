# ErrorSummary

A consolidated list of form validation errors shown at the top of a form. Uses `role="alert"`, `aria-labelledby` to its heading, and `tabindex="-1"` for programmatic focus after submit.

## What it is

`ErrorSummary` follows the GOV.UK / NHS England error summary pattern. It renders a `<div role="alert">` containing an `<h2>` title and a consumer-provided list of linked errors. The heading ID is auto-generated and wired to `aria-labelledby`. The container is focusable via `tabindex="-1"` so consumers can move focus to it after a submit attempt.

## What it does

- Renders `<div role="alert" aria-labelledby={titleId} tabindex="-1">`.
- Generates a unique ID for the heading and wires it to `aria-labelledby`.
- Renders `<h2 id={titleId}>{title}</h2>` followed by the children.
- Does not render anything inside the list automatically — the consumer owns the list markup.

## When to use it

- Above a form after a failed submit, summarising every field that needs attention.
- Accessibility-first forms that must announce validation outcomes audibly.
- Complex multi-field forms where users need a jumplist to errors.

## When not to use it

- For a single inline field error. Use `ErrorMessage` or `Field` instead.
- For non-form errors (e.g. network failures). Use `Alert` or `Notification`.
- When there are no errors — render it only when errors exist.

## How to use it

Render the summary only when there are errors. Give each invalid field a unique ID and use that ID in the matching link. The instance method `focus(options?: FocusOptions)` moves focus to the alert without adding a tab stop.

## Props

| Prop       | Type      | Default  | Description                                |
| ---------- | --------- | -------- | ------------------------------------------ |
| `class`    | `string`  | `""`     | CSS class appended to the base class.      |
| `title`    | `string`  | required | Heading text for the summary.              |
| `children` | `Snippet` | required | List of error links (typically a `<ul>`).  |
| `...rest`  | `unknown` | —        | Additional HTML attributes on the `<div>`. |

## Usage

Bind the component with `bind:this`. After a failed submit, wait for Svelte to render the errors with `tick()` and call `focus()` on the bound instance. For subsequent failed submissions, call it again even if the same errors remain.

```svelte
<script lang="ts">
  import ErrorSummary from "./ErrorSummary.svelte";
  import { tick } from "svelte";
  let name = $state("");
  let invalid = $state(false);
  let summary: { focus(): void } | undefined = $state();
  async function submit(event: SubmitEvent) {
    event.preventDefault();
    invalid = !name.trim();
    if (invalid) {
      await tick();
      summary?.focus();
    }
  }
</script>

<form onsubmit={submit}>
  {#if invalid}
    <ErrorSummary
      title="There is a problem"
      bind:this={summary}
    >
      <ul>
        <li><a href="#full-name">Enter your name</a></li>
      </ul>
    </ErrorSummary>
  {/if}
  <label for="full-name">Full name</label>
  <input
    id="full-name"
    aria-invalid={invalid || undefined}
    bind:value={name}
  />
  <button type="submit">Continue</button>
</form>
```

### Multiple linked errors

```svelte
<script lang="ts">
  import ErrorSummary from "./ErrorSummary.svelte";
</script>

<ErrorSummary title="Il y a un problème">
  <ul>
    <li><a href="#contact-name">Entrez votre nom</a></li>
    <li><a href="#contact-email">Entrez un e-mail valide</a></li>
  </ul>
</ErrorSummary>
<label for="contact-name">Nom</label>
<input
  id="contact-name"
  aria-invalid="true"
/>
<label for="contact-email">E-mail</label>
<input
  id="contact-email"
  type="email"
  aria-invalid="true"
/>
```

## Accessibility

- `role="alert"` ensures the summary is announced when it appears.
- `aria-labelledby` links the live region to its heading.
- `tabindex="-1"` allows focus via `element.focus()` after a failed submit.
- Error links should point to each field's ID so users can jump directly.

## Related components

- `ErrorMessage` — single inline error.
- `Field` — field wrapper with built-in error paragraph.
- `Alert` — generic status message.
- `Form` — form wrapper for submit handling.

---

Lily™ and Lily Design System™ are trademarks.
