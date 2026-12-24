# AlertDialog

A modal dialog for urgent messages requiring user acknowledgment. Uses the native HTML `<dialog>` element with `role="alertdialog"` and `aria-modal="true"`. Distinguished from the regular `Dialog` by the alertdialog role, which signals to assistive technologies that the content demands attention.

## What it is

A headless Svelte 5 component rendering a `<dialog>` only while `open` is true. Category: overlay / dialog primitive, a sibling of `Dialog`, `FileDialog`, `Sheet`, and `Drawer`.

## What it does

- Conditionally renders `<dialog class="alert-dialog {className}" open role="alertdialog" aria-modal="true">` when `open === true`.
- Always emits `aria-labelledby` pointing to the title. The id is generated per instance via `$props.id()` so multiple dialogs in the same document do not collide.
- Links the description paragraph and any additional instructions with `aria-describedby`.
- `open` prop is `$bindable(false)` so consumers can close it via `bind:open`.
- Renders the title as `<p><strong>{title}</strong></p>` by default. Set `headingLevel` to render a heading. The optional description is a paragraph. Action buttons come from children.
- The dialog opens with `showModal()` where available. Escape closes it by default.

## When to use it

- Confirming irreversible destructive actions ("Delete this item?").
- Warning about unsaved changes before leaving.
- Critical error messaging that must block interaction.

## When not to use it

- For non-critical modals — use `Dialog`.
- For auto-dismissing notifications — use `Toast` / `Sonner`.
- For inline status messaging — use `Alert`.
- For file browsing — use `FileDialog`.
- For drawers and sheets — use `Drawer` / `Sheet`.

## How to use it

Import `AlertDialog` from `./AlertDialog.svelte`. Bind `open` to local state. Pass `title` (required) and optional `description`. Supply action buttons as children.

## Props

- `class` — string, default `""`. CSS class appended to `alert-dialog`.
- `open` — boolean, default `false`, bindable.
- `title` — string, required. Heading text, referenced by `aria-labelledby`.
- `aria-describedby` — optional space-separated IDs of additional instructions. The component links its own description first, then your IDs in order, omitting duplicates.
- `description` — string, optional. Message text, referenced by `aria-describedby`.
- `headingLevel` — optional number from 1 to 6 for the title heading.
- `dismissible` — defaults to `true`. Set to `false` to require an explicit action and provide an accessible way to close the dialog.
- `initialFocus` — element or function returning the element to focus on opening.
- `returnFocus` — element or function returning the element to focus on closing. Defaults to the opener.
- `children` — `Snippet`, required. Action buttons / additional content.
- `...restProps` — additional HTML attributes spread onto the `<dialog>`.

## Usage

### Confirm destructive action

```svelte
<script lang="ts">
  import AlertDialog from "./AlertDialog.svelte";
  import Button from "../Button/Button.svelte";

  let showDialog = $state(false);
  function confirm() {
    showDialog = false;
  }
</script>

<Button onclick={() => (showDialog = true)}>Delete</Button>

<AlertDialog
  bind:open={showDialog}
  title="Confirm Deletion"
  description="This action cannot be undone."
>
  <Button onclick={() => (showDialog = false)}>Cancel</Button>
  <Button onclick={confirm}>Yes, delete</Button>
</AlertDialog>
```

### Simple acknowledgment

```svelte
<script lang="ts">
  import AlertDialog from "./AlertDialog.svelte";
  import Button from "../Button/Button.svelte";

  let showAlert = $state(true);
</script>

<AlertDialog
  bind:open={showAlert}
  title="Session Expired"
>
  <Button onclick={() => (showAlert = false)}>OK</Button>
</AlertDialog>
```

### Require a decision

```svelte
<script lang="ts">
  import AlertDialog from "./AlertDialog.svelte";
  import Button from "../Button/Button.svelte";

  let open = $state(true);
</script>

<AlertDialog
  dismissible={false}
  bind:open
  title="Unsaved changes"
  description="Leave without saving?"
>
  <Button onclick={() => (open = false)}>Stay</Button>
  <Button
    onclick={() => {
      open = false;
      history.back();
    }}>Leave</Button
  >
</AlertDialog>
```

### Driven by external condition

```svelte
<script lang="ts">
  import AlertDialog from "./AlertDialog.svelte";
  import Button from "../Button/Button.svelte";

  let error = $state<string | null>(null);
  let showErr = $derived(error !== null);
</script>

<AlertDialog
  open={showErr}
  title="Network error"
  description={error ?? ""}
>
  <Button onclick={() => (error = null)}>Dismiss</Button>
</AlertDialog>
```

## Accessibility

- `role="alertdialog"` communicates urgency to assistive technologies.
- `aria-modal="true"` signals modal behavior.
- `aria-labelledby` references the title. `aria-describedby` references the description when present.
- The browser keeps Tab inside the modal. When `dismissible={false}`, supply an explicit action that closes it.
- Follows the WAI-ARIA Alert and Message Dialogs Pattern.

## Related components

- `Dialog` — non-critical modal dialog.
- `FileDialog` — file-browsing dialog.
- `Alert` — inline urgent message, not modal.
- `Drawer`, `Sheet` — edge-anchored overlay panels.

---

Lily™ and Lily Design System™ are trademarks.
