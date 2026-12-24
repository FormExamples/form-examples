# Dialog

A modal or non-modal dialog built on the native `<dialog>` element with a bindable `open` state and Escape-to-close handling.

## What it is

`Dialog` conditionally renders a `<dialog>` element with `aria-label`, optional `aria-modal`, and an Escape key listener. When `open` is `false` the element is fully removed from the DOM. Modal dialogs use `showModal()` when available. A non-modal dialog uses the native `open` attribute.

## What it does

- Renders `<dialog open>` only when `open` is `true`.
- Applies `aria-label` for the accessible name.
- Applies `aria-modal="true"` when `modal` is `true`.
- A dismissible dialog closes on Escape. An open popover inside it gets the first Escape. You can observe key and cancel events with `onkeydown` and `oncancel`. Call `preventDefault()` to consume the event and keep the dialog open.
- Allows programmatic focus via `tabindex="-1"`.

## When to use it

- Confirmations, alerts, forms that require focused attention.
- Settings dialogs, details views, multi-step tasks that interrupt the main flow.
- Modal or non-modal secondary surfaces over the main page.

## When not to use it

- For urgent error alerts that cannot be dismissed. Use `AlertDialog` instead.
- For file pickers or file operations. Use `FileDialog` instead.
- For side-sliding panels or drawers. Use `Drawer` or `Sheet`.

## How to use it

Bind `open` to a state variable and toggle it with a trigger.

```svelte
<script lang="ts">
  import Dialog from "./Dialog.svelte";
  let open = $state(false);
</script>

<button
  type="button"
  onclick={() => (open = true)}>Open dialog</button
>
<Dialog
  label="Confirm action"
  bind:open
>
  <p>Are you sure?</p>
  <button
    type="button"
    onclick={() => (open = false)}>Close</button
  >
</Dialog>
```

## Props

| Prop              | Type          | Default  | Description                                                    |
| ----------------- | ------------- | -------- | -------------------------------------------------------------- |
| `class`           | `string`      | `""`     | CSS class appended to the base class.                          |
| `open`            | `boolean`     | `false`  | Whether the dialog is visible. Bindable.                       |
| `label`           | `string`      | required | Accessible name via `aria-label`.                              |
| `modal`           | `boolean`     | `true`   | Whether the dialog is modal (`aria-modal`).                    |
| `dismissible`     | `boolean`     | `true`   | Allow Escape and native cancel requests to dismiss the dialog. |
| `closeOnBackdrop` | `boolean`     | `false`  | Allow a press and click outside the dialog to dismiss it.      |
| `initialFocus`    | `FocusTarget` | optional | Element or function choosing the opening focus target.         |
| `returnFocus`     | `FocusTarget` | optional | Element or function choosing where focus goes on close.        |
| `children`        | `Snippet`     | required | Dialog body content.                                           |
| `...rest`         | `unknown`     | —        | Additional HTML attributes on the `<dialog>`.                  |

## Usage

### 1. Confirmation dialog

```svelte
<script lang="ts">
  import Dialog from "./Dialog.svelte";
  let open = $state(false);
  function confirm() {
    /* … */ open = false;
  }
</script>

<Dialog
  label="Confirm action"
  bind:open
>
  <p>Are you sure you want to proceed?</p>
  <button
    type="button"
    onclick={() => (open = false)}>Cancel</button
  >
  <button
    type="button"
    onclick={confirm}>Confirm</button
  >
</Dialog>
```

### 2. Non-modal notice

```svelte
<script lang="ts">
  import Dialog from "./Dialog.svelte";
  let showNotice = $state(false);
</script>

<button
  type="button"
  onclick={() => (showNotice = true)}>Open notification</button
>
<Dialog
  label="Notification"
  bind:open={showNotice}
  modal={false}
>
  <p>Your file has been saved.</p>
  <button
    type="button"
    onclick={() => (showNotice = false)}>Close</button
  >
</Dialog>
```

### 3. Form inside a dialog

```svelte
<script lang="ts">
  import Dialog from "./Dialog.svelte";
  let open = $state(false);
  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    open = false;
  }
</script>

<button
  type="button"
  onclick={() => (open = true)}>Open create account</button
>
<Dialog
  label="Create account"
  bind:open
>
  <form onsubmit={handleSubmit}>
    <input
      aria-label="Name"
      name="name"
      required
    />
    <button type="submit">Create</button>
  </form>
  <button
    type="button"
    onclick={() => (open = false)}>Close</button
  >
</Dialog>
```

### 4. Multiple dialogs

```svelte
<script lang="ts">
  import Dialog from "./Dialog.svelte";
  let step1Open = $state(false);
  let step2Open = $state(false);
</script>

<button
  type="button"
  onclick={() => (step1Open = true)}>Open step 1</button
>
<Dialog
  label="Step 1"
  bind:open={step1Open}
>
  <button
    type="button"
    onclick={() => {
      step1Open = false;
      step2Open = true;
    }}>Next</button
  >
</Dialog>
<Dialog
  label="Step 2"
  bind:open={step2Open}
>
  <button
    type="button"
    onclick={() => (step2Open = false)}>Finish</button
  >
</Dialog>
```

### 5. Escape to close (built in)

```svelte
<script lang="ts">
  import Dialog from "./Dialog.svelte";
  let open = $state(false);
</script>

<button
  type="button"
  onclick={() => (open = true)}>Open press escape to close</button
>
<Dialog
  label="Press Escape to close"
  bind:open
>
  <p>Hit Escape to close this dialog.</p>
  <button
    type="button"
    onclick={() => (open = false)}>Close</button
  >
</Dialog>
```

## Accessibility

- Implicit `role="dialog"` from `<dialog>`, with `aria-label` and optional `aria-modal="true"`.
- The browser keeps Tab inside a native modal. In the fallback, the component marks the surrounding page inert while the dialog is open.
- On close, focus returns to the opener unless focus has already moved elsewhere. If a rerender replaces the opener, give the new element the same id in the same document or shadow root.

## Related components

- `AlertDialog` — dialog for urgent, must-acknowledge messages.
- `FileDialog` — dialog for file operations.
- `Drawer`, `Sheet` — edge-aligned panels.
- `Popover`, `Popup`, `HoverCard` — lighter-weight floating surfaces.

---

Lily™ and Lily Design System™ are trademarks.
