<script lang="ts">
    import type { SvelteHTMLElements } from "svelte/elements";
    // FileInput component
    //
    // A file input wrapping a native <input type="file"> with accessible labeling.
    // Allows users to select one or more files from their device for upload. Supports
    // filtering by accepted file types, multiple file selection, and standard form
    // states. Used in upload forms, profile editors, and document management interfaces.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   accept — string, default undefined. Comma-separated accepted file types (MIME types or extensions).
    //   multiple — boolean, default false. Whether multiple files can be selected.
    //   required — boolean, default false. Whether a file selection is required.
    //   disabled — boolean, default false. Whether the file input is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <FileInput label="Upload photo" accept="image/*" />
    //
    // Examples:
    //   <!-- Image file input -->
    //   <FileInput label="Upload photo" accept="image/*" />
    //
    //   <!-- Multiple document upload -->
    //   <FileInput label="Attach documents" accept=".pdf,.doc,.docx" multiple />
    //
    //   <!-- Required profile picture -->
    //   <FileInput label="Profile picture" accept="image/png,image/jpeg" required />
    //
    // Keyboard:
    //   - Enter/Space: opens the file picker dialog (native browser behavior)
    //
    // Accessibility:
    //   - aria-label provides the accessible name since no visible <label> is included
    //
    // Internationalization:
    //   - The label prop accepts any string; consumers provide localized text
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - No bindable value; file inputs are read-only by security policy
    //
    // References:
    //   - MDN input type="file": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file

    import { resolveLabel } from "../Label/resolve-label";

    let {
        class: className = "",
        label,
        accept = undefined,
        multiple = false,
        required = false,
        disabled = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Accepted file types. */
        accept?: string;
        /** Allow multiple files. */
        multiple?: boolean;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["input"],
        "label" | "accept" | "multiple" | "required" | "disabled"
    > = $props();
</script>

<!-- FileInput.svelte -->
<input
    class={["file-input", className]}
    {accept}
    {multiple}
    {required}
    {disabled}
    {...restProps}
    type="file"
    aria-label={resolveLabel(label, restProps["aria-label"])}
/>
