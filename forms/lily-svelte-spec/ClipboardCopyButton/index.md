# ClipboardCopyButton

A headless `<button>` that copies a supplied string to the system clipboard using `navigator.clipboard.writeText`. It tracks an internal `copied` state that automatically resets after 2 seconds by default and is exposed via `data-copied` so consumers can style a "Copied!" visual state.

## What it is

Pass a string as `text` or supply a `copy` function to get the latest text on each click. Only the latest request can start a new write, select the fallback, or report a result. Removing the button discards pending results. The browser can still finish writes already in progress.

## What it does

- Renders `<button type="button" aria-label={label} data-copied={copied}>`.
- With `aria-disabled="true"`, remains focusable and skips click handlers and clipboard requests.
- Calls `onclick` first. Calling `event.preventDefault()` skips copying.
- Writes the result of `copy()` or the supplied `text`.
- Exposes `copied` state through the `data-copied` attribute.
- Calls `onsuccess()` on success and `onerror(err)` on failure.

## When to use it

- "Copy link", "Copy code", "Copy command" affordances on code blocks, share dialogs, and output panels.
- Anywhere a user benefits from one-click copy to clipboard with immediate visual feedback.

## When not to use it

- When the consumer needs a non-interactive copy trigger — use a custom button with your own logic.
- For copying rich content (HTML, images) — the component only handles plain text via `writeText`.

## How to use it

Provide an accessible `label` and a source of text. Pass a field as `fallback` and use `onerror` to tell the user how to copy the selected text manually. Use `onsuccess` to show a toast, and CSS against `[data-copied="true"]` for inline feedback.

## Props

| Prop           | Type                              | Default                 | Description                                       |
| -------------- | --------------------------------- | ----------------------- | ------------------------------------------------- |
| `class`        | `string`                          | `""`                    | CSS class name appended to the base class.        |
| `text`         | `string`                          | required without `copy` | Text to write to the clipboard.                   |
| `copy`         | `() => string \| Promise<string>` | `undefined`             | Takes precedence over `text`.                     |
| `fallback`     | `HTMLElement`                     | `undefined`             | Select its text on failure.                       |
| `duration`     | `number`                          | `2000`                  | Time in milliseconds to show success.             |
| `label`        | `string`                          | required                | `aria-label` for the button.                      |
| `onsuccess`    | `() => void`                      | `undefined`             | Called after a successful write.                  |
| `onerror`      | `(error: unknown) => void`        | `undefined`             | Called if the write fails.                        |
| `children`     | `Snippet`                         | `undefined`             | Optional custom button content.                   |
| `...restProps` | `unknown`                         | —                       | Additional attributes spread onto the `<button>`. |

## Usage

```svelte
<script lang="ts">
  import ClipboardCopyButton from "./ClipboardCopyButton.svelte";
</script>

<ClipboardCopyButton
  text="https://example.com"
  label="Copy link"
/>
```

```svelte
<script lang="ts">
  import ClipboardCopyButton from "./ClipboardCopyButton.svelte";

  const code = "npm install @lilydesignsystem/svelte-headless";
</script>

<ClipboardCopyButton
  text={code}
  label="Copy install command"
>
  Copy command
</ClipboardCopyButton>
```

```svelte
<script lang="ts">
  import ClipboardCopyButton from "./ClipboardCopyButton.svelte";

  let message = $state("");
</script>

<ClipboardCopyButton
  text="Share: https://example.com/post/42"
  label="Copy share link"
  onsuccess={() => (message = "Copied!")}
  onerror={(e) => (message = `Copy failed: ${String(e)}`)}
>
  Copy
</ClipboardCopyButton>
<p aria-live="polite">{message}</p>
```

```svelte
<script lang="ts">
  import ClipboardCopyButton from "./ClipboardCopyButton.svelte";

  let email = $state("joel@example.com");
</script>

<ClipboardCopyButton
  text={email}
  label="Copy email address"
>
  {email}
</ClipboardCopyButton>
```

## Accessibility

- The native `<button>` supplies button semantics, focus, Enter/Space activation.
- `aria-label` names the button, which is especially important when `children` is empty.
- `data-copied` is a CSS hook only — pair with an `aria-live` message (e.g. outside the button) so screen readers also hear the success.

## Related components

- `Button` — generic button.
- `Toast`, `Sonner` — notification surfaces for success/error feedback.

---

Lily™ and Lily Design System™ are trademarks.
