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

    import type { SvelteHTMLElements } from "svelte/elements";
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
         * Grow and shrink with the text (the Roadmaps tracker, tasks.md P87-T16): CSS `field-sizing: content` where the
         * browser has it, else the height is fitted to the text on each change and when the width changes. `rows` stays
         * the smallest height in the fallback. Sets `data-auto-resize`. Off by default; nothing runs while it is off.
         */
        autoResize?: boolean;
    } & Omit<
        SvelteHTMLElements["textarea"],
        "label" | "value" | "rows" | "required" | "disabled" | "autoResize"
    > = $props();

    // Auto-resize: native where it can be, otherwise fitted while it is on, and nothing at all while it is off.
    function nativeFieldSizing(): boolean {
        return (
            typeof CSS !== "undefined" &&
            typeof CSS.supports === "function" &&
            CSS.supports("field-sizing", "content")
        );
    }

    // Physical height, because scrollHeight is physical.
    function fit(node: HTMLTextAreaElement) {
        node.style.height = "auto";
        const style = getComputedStyle(node);
        const borders =
            style.boxSizing === "border-box"
                ? // A computed border width is always a length, "0px" with no border.
                  parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
                : 0;
        node.style.height = `${node.scrollHeight + borders}px`;
    }

    $effect(() => {
        const node = element;
        if (!node || !autoResize) return;
        if (nativeFieldSizing()) {
            node.style.setProperty("field-sizing", "content");
            return () => node.style.removeProperty("field-sizing");
        }
        void value;
        fit(node);
        return () => node.style.removeProperty("height");
    });

    // A narrower field wraps more lines: refit when the width changes (not the height, which fit() itself changes).
    $effect(() => {
        const node = element;
        if (!node || !autoResize || nativeFieldSizing() || typeof ResizeObserver === "undefined")
            return;
        let width = node.clientWidth;
        const observer = new ResizeObserver(() => {
            if (node.clientWidth === width) return;
            width = node.clientWidth;
            fit(node);
        });
        observer.observe(node);
        return () => observer.disconnect();
    });

    // A <label for> or a wrapping <label> names it too: element.labels finds both (tasks.md P85-T24).
    let element: HTMLTextAreaElement | undefined = $state();

    $effect(() =>
        warnMissingName(
            "TextAreaInput",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
            element?.labels?.length,
        ),
    );
</script>

<!-- TextAreaInput.svelte -->
<textarea
    class={["text-area-input", className]}
    bind:this={element}
    aria-label={label || undefined}
    bind:value
    {rows}
    {required}
    {disabled}
    data-auto-resize={autoResize ? "" : undefined}
    {...restProps}></textarea>
