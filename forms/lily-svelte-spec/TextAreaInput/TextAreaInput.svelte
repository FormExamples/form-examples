<script lang="ts">
    // TextAreaInput component
    //
    // A headless multi-line text input that wraps the native HTML <textarea>
    // element. Used for comments, messages, descriptions, feedback, code input,
    // and any scenario where users need to enter extended text content. Unlike
    // a single-line TextInput, TextAreaInput provides a larger, scrollable text area
    // that supports multiple lines.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   value — string, default "". Bindable text content; supports bind:value.
    //   rows — number, default undefined. Number of visible text rows.
    //   required — boolean, default false. Whether the text-area-input is required.
    //   disabled — boolean, default false. Whether the text-area-input is disabled.
    //   ...restProps — additional HTML attributes spread onto the <textarea>.
    //
    // Syntax:
    //   <TextAreaInput label="Comments" bind:value rows={5} />
    //
    // Examples:
    //   <!-- Required description field -->
    //   <TextAreaInput label="Description" bind:value={description} required />
    //
    //   <!-- Read-only notes -->
    //   <TextAreaInput label="Notes" bind:value disabled={isReadOnly} />
    //
    // Keyboard:
    //   - Tab: moves focus to and from the text-area-input (native behavior)
    //   - Enter: inserts a new line (does not submit forms)
    //   - All standard text editing keys function normally
    //
    // Accessibility:
    //   - aria-label={label} provides an accessible name since no visible <label> is included
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Uses $bindable() for two-way data binding on value
    //   - Consumer can wrap with their own visible <label> element
    //
    // References:
    //   - MDN text-area-input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/text-area-input

    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { syncIsolatedReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { attachAutoResize, type AutoResize } from "../auto-resize";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label,
        value = $bindable(""),
        rows = undefined,
        required = false,
        disabled = false,
        autoResize = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Current value. Bindable. */
        value?: string;
        /** Number of visible rows. */
        rows?: number;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
        /**
         * Grow and shrink with the text (the Roadmaps tracker, tasks.md P87-T16): the height is fitted to the text on each
         * change and when the width changes. `rows` and your own min-height stay the smallest height, and a max-height
         * the largest. Sets `data-auto-resize`. Off by default; nothing runs while it is off.
         */
        autoResize?: boolean;
    } & Omit<
        SvelteHTMLElements["textarea"],
        "label" | "value" | "rows" | "required" | "disabled" | "autoResize"
    > = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    const initialValue = untrack(() => value);
    $effect(() => {
        return syncIsolatedReset(element!, (field) => (value = field.value), restProps.form)
            ?.destroy;
    });

    // Auto-resize: fitted while it is on, and nothing at all while it is off.
    let resizer: AutoResize | undefined;
    $effect(() => {
        if (!element || !autoResize) return;
        const attached = attachAutoResize(element);
        resizer = attached;
        return () => {
            attached.stop();
            resizer = undefined;
        };
    });
    $effect(() => {
        void value;
        void rows;
        resizer?.refit();
    });

    // A <label for> or a wrapping <label> names it too: element.labels finds both (tasks.md P85-T24).
    let element: HTMLTextAreaElement | undefined = $state();

    $effect(() =>
        warnMissingName(
            "TextAreaInput",
            accessibleLabel,
            restProps["aria-labelledby"]?.trim(),
            element?.labels?.length,
        ),
    );
</script>

<!-- TextAreaInput.svelte -->
<textarea
    class={["text-area-input", className]}
    bind:this={element}
    bind:value
    defaultValue={initialValue}
    {rows}
    {required}
    {disabled}
    data-auto-resize={autoResize ? "" : undefined}
    {...restProps}
    aria-label={accessibleLabel}></textarea>
