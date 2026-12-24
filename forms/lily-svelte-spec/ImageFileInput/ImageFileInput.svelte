<script lang="ts">
    import type { SvelteHTMLElements } from "svelte/elements";
    // ImageFileInput component
    //
    // An image file input that provides a file upload control pre-configured to accept
    // image files. Wraps a native <input type="file"> element with accessible labeling
    // and sensible defaults for image selection. Useful for profile photo uploads, gallery
    // image selection, document scanning, and any form requiring image file input.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name applied via aria-label.
    //   accept — string, default "image/*". MIME type filter for the file picker dialog.
    //   required — boolean, default false. Whether the input is required for form submission.
    //   disabled — boolean, default false. Whether the input is disabled.
    //   ...restProps — additional HTML attributes spread onto the input element.
    //
    // Syntax:
    //   <ImageFileInput label="Upload profile photo" />
    //
    // Examples:
    //   <!-- Basic image upload -->
    //   <ImageFileInput label="Upload profile photo" />
    //
    //   <!-- Restricted to specific image formats -->
    //   <ImageFileInput label="Upload document scan" accept="image/png, image/jpeg" required />
    //
    // Keyboard:
    //   - Tab: Focus the file input
    //   - Enter / Space: Open the file picker dialog (native browser behavior)
    //
    // Accessibility:
    //   - aria-label provides an accessible name for the file input
    //   - Uses native <input type="file"> which provides built-in keyboard and screen reader support
    //
    // Internationalization:
    //   - The label prop allows localized accessible names; no hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses native <input type="file"> element with accept="image/*" default
    //   - Consumer can narrow accepted types via the accept prop
    //
    // References:
    //   - MDN Input type="file": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file
    let {
        class: className = "",
        label,
        accept = "image/*",
        required = false,
        disabled = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        accept?: string;
        required?: boolean;
        disabled?: boolean;
    } & Omit<SvelteHTMLElements["input"], "label" | "accept" | "required" | "disabled"> = $props();
</script>

<!-- ImageFileInput.svelte -->
<input
    class={["image-file-input", className]}
    aria-label={label?.trim() ? label : undefined}
    {accept}
    {required}
    {disabled}
    {...restProps}
    type="file"
/>
