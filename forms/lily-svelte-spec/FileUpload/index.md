# FileUpload

A button-triggered file picker for uploading files. Wraps a hidden `<input type="file">` with a visible `<button>` and a polite live region. Pass `selectedLabel` to announce the number of selected files.

## What it is

`FileUpload` provides a richer alternative to `FileInput`: the picker is triggered by an accessible `<button>`, and an `aria-live="polite"` status region announces the selected file count. Useful when you want to theme the trigger visually while retaining the native file picker.

## What it does

- Renders a `<div>` containing a `<button type="button">`, a hidden `<input type="file">`, and a polite status `<span>`.
- Clicks on the button invoke `inputRef.click()` to open the native picker.
- Tracks selection count via `$state()` (`data-file-count`) and renders the consumer's `selectedLabel(count)` in the live region; without it the region stays empty.
- Calls `onchange` with the chosen files. Turn on `dropZone` to accept files dropped on the wrapper. Single-file mode keeps the first dropped file.
- The button remains available for keyboard access. Disabling the control blocks both the picker and drops. Resetting the form clears the count without calling `onchange`.
- `accept` guides the file chooser. Validate files received by either route in your application.

## When to use it

- Forms where upload should be triggered from a styled button.
- Single or multi-file uploads that need immediate status feedback.
- Any case where you want a polite live region announcing selection changes.

## When not to use it

- For image-only with preview. Use `ImageFileInput`.
- For simple native-styled pickers. Use `FileInput`.

## How to use it

Provide the button text in `label`. Use `onchange` to read the selected files. Your application decides when and where to send them.

```svelte
<script lang="ts">
  import FileUpload from "./FileUpload.svelte";
  let selected = $state("");
</script>

<FileUpload
  label="Select a PDF"
  accept=".pdf"
  onchange={(files) => (selected = files?.[0]?.name ?? "")}
/>
<output>{selected}</output>
```

## Props

| Prop            | Type                                | Default     | Description                                                                    |
| --------------- | ----------------------------------- | ----------- | ------------------------------------------------------------------------------ |
| `class`         | `string`                            | `""`        | CSS class appended to the base class.                                          |
| `label`         | `string`                            | required    | Accessible name and button text.                                               |
| `accept`        | `string`                            | `undefined` | Accepted file types.                                                           |
| `multiple`      | `boolean`                           | `false`     | Allow selecting multiple files.                                                |
| `disabled`      | `boolean`                           | `false`     | Disable the button, input and drop zone.                                       |
| `dropZone`      | `boolean`                           | `false`     | Accept dropped files. The wrapper exposes `data-drag-over` during a file drag. |
| `selectedLabel` | `(count: number) => string`         | —           | Localized status text. Omit to leave the status empty.                         |
| `live`          | `"polite" \| "assertive" \| "off"`  | `"polite"`  | Announcement priority.                                                         |
| `atomic`        | `boolean`                           | —           | Announce the whole status when it changes.                                     |
| `onchange`      | `(files: FileList \| null) => void` | `undefined` | Callback when files are selected.                                              |
| `...rest`       | `unknown`                           | —           | Additional HTML attributes on the wrapper.                                     |

## Usage

### 1. Announce a PDF selection

```svelte
<script lang="ts">
  import FileUpload from "./FileUpload.svelte";
</script>

<FileUpload
  label="Select a PDF"
  accept=".pdf"
  selectedLabel={() => "PDF selected"}
/>
```

### 2. Multiple images

```svelte
<script lang="ts">
  import FileUpload from "./FileUpload.svelte";
</script>

<FileUpload
  label="Upload images"
  accept="image/*"
  multiple
  selectedLabel={(count) => (count === 1 ? "1 image selected" : `${count} images selected`)}
/>
```

### 3. Disabled state

```svelte
<script lang="ts">
  import FileUpload from "./FileUpload.svelte";
</script>

<FileUpload
  label="Upload"
  disabled
/>
```

### 4. Inside a Field

```svelte
<script lang="ts">
  import FileUpload from "./FileUpload.svelte";
  import Field from "../Field/Field.svelte";
</script>

<Field
  as="fieldset"
  label="Supporting documents"
>
  <FileUpload
    label="Attach files"
    accept=".pdf,.doc,.docx"
    multiple
    selectedLabel={(count) => `Files selected: ${count}`}
  />
</Field>
```

### 5. List file names and sizes

```svelte
<script lang="ts">
  import FileUpload from "./FileUpload.svelte";
  let documents = $state<File[]>([]);
  function handleFiles(files: FileList | null) {
    documents = Array.from(files ?? []);
  }
</script>

<FileUpload
  label="Select documents"
  multiple
  onchange={handleFiles}
/>
<ul>
  {#each documents as file}<li>{file.name} ({file.size} bytes)</li>{/each}
</ul>
```

## Accessibility

- `aria-label` on the trigger button.
- `aria-live="polite"` announces the text returned by `selectedLabel`.
- `data-file-count` attribute is exposed for CSS or testing.
- The status text is the consumer's: pass `selectedLabel`, for example ``(n) => (n === 1 ? "1 file selected" : `${n} files selected`)``, using `Intl.PluralRules` for languages with more plural forms.

## Related components

- `FileInput` — minimal native file input.
- `ImageFileInput` — image-only file input with preview.
- `FileManager`, `FileDialog` — higher-level file management surfaces.

---

Lily™ and Lily Design System™ are trademarks.
