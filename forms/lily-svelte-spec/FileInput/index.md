# FileInput

A headless file input that wraps a native `<input type="file">` with accessible labelling, optional accepted file types, and multiple-selection support.

A blank `aria-label` preserves the supplied label.

## What it is

`FileInput` is a thin wrapper around `<input type="file">`. It contributes `aria-label`, and forwards `accept`, `multiple`, `required`, and `disabled`. The file selection itself is managed by the browser; for security reasons there is no bindable value.

## What it does

- Renders `<input type="file" aria-label={label}>`.
- Forwards `accept`, `multiple`, `required`, `disabled`.
- Spreads `restProps` onto the `<input>`.

## When to use it

- Basic file selection in any form.
- Image uploads, document attachments, profile pictures.
- When you want the browser's native file picker UI.

## When not to use it

- For drag-and-drop upload zones with progress. Use `FileUpload`.
- For the default image filter. Use `ImageFileInput`.
- For file browsing inside the app. Use `FileManager` or `FileDialog`.

## How to use it

Pass `label` if no visible label or `aria-labelledby` names the field.

```svelte
<script lang="ts">
  import FileInput from "./FileInput.svelte";
</script>

<FileInput
  label="Upload photo"
  accept="image/*"
/>
```

## Props

| Prop       | Type      | Default     | Description                                  |
| ---------- | --------- | ----------- | -------------------------------------------- |
| `class`    | `string`  | `""`        | CSS class appended to the base class.        |
| `label`    | `string`  | `undefined` | Optional accessible name via `aria-label`.   |
| `accept`   | `string`  | `undefined` | Comma-separated MIME types or extensions.    |
| `multiple` | `boolean` | `false`     | Allow selecting multiple files.              |
| `required` | `boolean` | `false`     | Whether the input is required.               |
| `disabled` | `boolean` | `false`     | Whether the input is disabled.               |
| `...rest`  | `unknown` | —           | Additional HTML attributes on the `<input>`. |

## Usage

### Multiple documents

```svelte
<script lang="ts">
  import FileInput from "./FileInput.svelte";
</script>

<FileInput
  label="Attach documents"
  accept=".pdf,.doc,.docx"
  multiple
/>
```

### Required profile picture

```svelte
<script lang="ts">
  import FileInput from "./FileInput.svelte";
</script>

<FileInput
  label="Profile picture"
  accept="image/png,image/jpeg"
  required
/>
```

### Inside a Field

```svelte
<script lang="ts">
  import Field from "../Field/Field.svelte";
  import FileInput from "./FileInput.svelte";
</script>

<Field
  label="Avatar"
  description="PNG or JPEG, up to 5 MB"
>
  {#snippet children({ id, describedBy })}
    <FileInput
      {id}
      aria-describedby={describedBy}
      name="avatar"
      accept="image/png,image/jpeg"
    />
  {/snippet}
</Field>
```

### Selected documents

Use a visible label and give the input a `name` to include the files in a form. Read the file list from the change event.

```svelte
<script lang="ts">
  import FileInput from "./FileInput.svelte";
  let names = $state<string[]>([]);
</script>

<label
  >Documents<FileInput
    name="documents"
    multiple
    accept=".pdf"
    onchange={(event) => (names = Array.from(event.currentTarget.files ?? [], (file) => file.name))}
  /></label
>
<p role="status">{names.join(", ")}</p>
```

## Accessibility

- A blank `label` leaves `aria-label` off the input so the visible label can name it.
- Native `<input type="file">` provides keyboard support (Enter/Space opens the picker).
- Consumers should convey file name, size, and type feedback separately (e.g. via `FileUpload`'s live region).

## Related components

- `FileUpload` — button-triggered uploader with a live file-count announcement.
- `ImageFileInput` — image file input with an image filter.
- `FileManager` — embedded file browser region.
- `FileDialog` — modal file operation dialog.

---

Lily™ and Lily Design System™ are trademarks.
