<script lang="ts">
    import type { SvelteHTMLElements } from "svelte/elements";
    import { afterFormReset } from "../after-form-reset";
    import { warnMissingName } from "../dev-warning";
    // FileUpload component
    //
    // A button-triggered file picker for uploading files. Combines a hidden
    // <input type="file"> with a visible button and a live status region that
    // announces how many files have been selected. Useful for document uploads,
    // image uploads, and any form that accepts file attachments.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name for the upload button; also displayed as button text.
    //   accept — string, default undefined. Accepted file types (e.g., ".pdf", "image/*").
    //   multiple — boolean, default false. Whether to allow selecting multiple files.
    //   disabled — boolean, default false. Whether the button is disabled.
    //   onchange — (files: FileList | null) => void, default undefined. Callback when files are selected.
    //   selectedLabel — (count: number) => string, optional. The status for a count of files, in the consumer's words;
    //     plural forms are the consumer's. Without it the status stays empty: no English default.
    //   ...restProps — additional HTML attributes spread onto the outer <div>.
    //
    // Syntax:
    //   <FileUpload label="Upload files" accept=".pdf" onchange={handleFiles} />
    //
    // Examples:
    //   <!-- Basic file upload -->
    //   <FileUpload label="Upload files" accept=".pdf" onchange={handleFiles} />
    //
    //   <!-- Multiple image upload -->
    //   <FileUpload label="Upload images" accept="image/*" multiple onchange={handleImages} />
    //
    // Keyboard:
    //   - Tab: focus the upload button
    //   - Enter/Space: activate the file picker dialog (native button behavior)
    //
    // Accessibility:
    //   - aria-label on the button provides the accessible name
    //   - aria-live={live} on the status span announces file count changes
    //   - data-file-count attribute for consumer CSS or testing
    //   - Hidden file input is triggered via button click
    //
    // Internationalization:
    //   - The label prop accepts any string; consumers provide localized text
    //   - selectedLabel supplies the localized file count and plural forms.
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses type="button" on trigger to prevent form submission
    //   - Tracks file count via $state() for the live status region
    //
    // References:
    //   - MDN input type="file": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file

    let {
        class: className = "",
        live = "polite",
        atomic = undefined,
        label,
        accept = undefined,
        multiple = false,
        disabled = false,
        onchange = undefined,
        selectedLabel = undefined,
        dropZone = false,
        ...restProps
    }: {
        /** aria-live politeness: "polite" (default), or "assertive" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        /** Accessible label for the button. */
        label: string;
        /** Accepted file types. */
        accept?: string;
        /** Allow multiple files. */
        multiple?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
        /** Callback with selected files. */
        onchange?: (files: FileList | null) => void;
        /** The status for a count of files; plural forms are the consumer's. */
        selectedLabel?: (count: number) => string;
        /**
         * The root also accepts dropped files, into the same onchange and count, with data-drag-over while a file is held
         * over it. Dragging is never the only way: the button still chooses files, and the drop zone adds no tab stop.
         */
        dropZone?: boolean;
    } & Omit<
        SvelteHTMLElements["div"],
        | "live"
        | "atomic"
        | "label"
        | "accept"
        | "multiple"
        | "disabled"
        | "onchange"
        | "selectedLabel"
        | "dropZone"
    > = $props();

    let inputRef: HTMLInputElement;
    let fileCount = $state(0);
    let dragOver = $state(false);

    $effect(() => warnMissingName("FileUpload", label));
    $effect(() => {
        if (disabled || !dropZone) dragOver = false;
    });
    $effect(() => {
        if (inputRef.form)
            return afterFormReset(inputRef.form, () => {
                fileCount = 0;
                dragOver = false;
            });
    });

    function handleClick(event: MouseEvent) {
        if (!event.defaultPrevented && !inputRef.matches(":disabled")) inputRef.click();
    }

    function select(files: FileList | null) {
        fileCount = files?.length ?? 0;
        onchange?.(files);
    }

    /** Keep the first file in single-file mode, including on older engines
     * where a new DataTransfer cannot be constructed. */
    function dropped(files: FileList): FileList {
        if (multiple || files.length <= 1) return files;
        const first = files[0];
        if (typeof DataTransfer === "undefined") {
            return Object.assign([first], {
                item: (index: number) => (index === 0 ? first : null),
            });
        }
        const one = new DataTransfer();
        one.items.add(first);
        return one.files;
    }

    type FileDrag = DragEvent & { currentTarget: HTMLDivElement };

    function handleDragOver(event: FileDrag) {
        restProps.ondragover?.(event);
        dragOver =
            dropZone &&
            !inputRef.matches(":disabled") &&
            !!event.dataTransfer?.types.includes("Files");
        if (dragOver) event.preventDefault();
    }

    function handleDragLeave(event: FileDrag) {
        restProps.ondragleave?.(event);
        const next = event.relatedTarget as Node | null;
        if (!next?.nodeType || !event.currentTarget.contains(next)) dragOver = false;
    }

    function handleDrop(event: FileDrag) {
        dragOver = false;
        restProps.ondrop?.(event);
        if (event.defaultPrevented || !dropZone || inputRef.matches(":disabled")) return;
        const files = event.dataTransfer?.files;
        if (!files?.length) return;
        event.preventDefault();
        select(dropped(files));
    }

    function handleChange() {
        if (!inputRef.matches(":disabled")) select(inputRef.files);
    }
</script>

<!-- FileUpload.svelte -->
<div
    class={["file-upload", className]}
    data-drop-zone={dropZone ? "" : undefined}
    data-drag-over={dragOver ? "" : undefined}
    {...restProps}
    ondragover={handleDragOver}
    ondragleave={handleDragLeave}
    ondrop={handleDrop}
>
    <button
        type="button"
        aria-label={label}
        {disabled}
        onclick={handleClick}
    >
        {label}
    </button>
    <input
        bind:this={inputRef}
        type="file"
        {accept}
        {multiple}
        {disabled}
        hidden
        onchange={handleChange}
    />
    <span
        aria-live={live}
        aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
        data-file-count={fileCount}
    >
        {#if fileCount > 0 && selectedLabel}
            {selectedLabel(fileCount)}
        {/if}
    </span>
</div>
