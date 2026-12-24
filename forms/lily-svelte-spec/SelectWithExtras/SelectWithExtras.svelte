<script lang="ts">
    // SelectWithExtras component
    //
    // A headless enhanced select that wraps a native <select> element with optional
    // content areas before and after it. Allows consumers to place supplementary
    // elements such as icons, flags, status indicators, or helper text alongside
    // the select without breaking its accessibility. Preserves full native select
    // behavior including keyboard navigation and form submission.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional. Accessible label for the select via aria-label.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   value — string, bindable. Omit to use the native option selection.
    //   required — boolean, default false. Whether the select is required for form validation.
    //   disabled — boolean, default false. Whether the select is disabled.
    //   children — Snippet, required. <option> elements for the select.
    //   before — Snippet, optional. Content rendered before the select element.
    //   after — Snippet, optional. Content rendered after the select element.
    //   ...restProps — additional HTML attributes spread onto the wrapper <div>.
    //
    // Syntax:
    //   <SelectWithExtras label="Country" bind:value>
    //     <option value="us">USA</option>
    //   </SelectWithExtras>
    //
    // Examples:
    //   <!-- With before snippet for a flag icon -->
    //   <SelectWithExtras label="Country" bind:value>
    //     {#snippet before()}<span>Flag:</span>{/snippet}
    //     <option value="us">USA</option>
    //     <option value="uk">United Kingdom</option>
    //   </SelectWithExtras>
    //
    //   <!-- With after snippet for a unit label -->
    //   <SelectWithExtras label="Unit" bind:value={unit}>
    //     {#snippet after()}<span>selected</span>{/snippet}
    //     <option value="kg">Kilograms</option>
    //     <option value="lb">Pounds</option>
    //   </SelectWithExtras>
    //
    // Keyboard:
    //   - Tab: moves focus to the native select element
    //   - Arrow Up/Down: navigates between options (native select behavior)
    //   - Space/Enter: opens the dropdown (native select behavior)
    //   - Escape: closes the dropdown (native select behavior)
    //
    // Accessibility:
    //   - aria-label on the <select> provides the accessible name
    //   - Native <select> semantics are fully preserved
    //
    // Internationalization:
    //   - The label prop externalizes the accessible name for localization
    //   - Before/after snippet content is consumer-provided for localization
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Value uses $bindable() for two-way binding with bind:value
    //   - restProps spread onto the wrapper <div>, not the <select>
    //   - Before/after snippets are conditionally rendered only when provided
    //
    // References:
    //   - HTML <select> element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select
    //   - WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/

    import { untrack, type Snippet } from "svelte";
    import { syncIsolatedReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { compositeAria } from "../Field/composite-aria";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label = undefined,
        inputId = undefined,
        name = undefined,
        form = undefined,
        labelledBy = undefined,
        value = $bindable(),
        required = false,
        disabled = false,
        children,
        before,
        after,
        ...restProps
    }: {
        /** Accessible label. */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's (its inputId); a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** Submission name for the native select. */
        name?: string;
        /** Id of the form that owns the select. */
        form?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby. Takes precedence over the forwarded name (tasks.md P85-T24). */
        labelledBy?: string;
        /** Selected value. Bindable. */
        value?: string;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
        /** Option elements. */
        children: Snippet;
        /** Content before the select. */
        before?: Snippet;
        /** Content after the select. */
        after?: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "name"
        | "form"
        | "value"
        | "required"
        | "disabled"
        | "children"
        | "before"
        | "after"
    > = $props();

    let element = $state<HTMLSelectElement>();
    $effect(() => {
        return syncIsolatedReset(element!, (field) => (value = field.value), form)?.destroy;
    });

    const aria = $derived(compositeAria(restProps, { label, inputId, labelledBy }));
    // Leave the options' selected attributes alone when the consumer omits value.
    const defaults = untrack(() => (value === undefined ? {} : { defaultValue: value }));

    $effect(() =>
        warnMissingName(
            "SelectWithExtras",
            label,
            inputId,
            labelledBy,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );
</script>

<!-- SelectWithExtras.svelte -->
<div
    class={["select-with-extras", className]}
    {...restProps}
    {...aria.wrapper}
>
    {#if before}
        {@render before()}
    {/if}
    <select
        id={inputId}
        {name}
        {form}
        bind:this={element}
        {...aria.control}
        bind:value
        {...defaults}
        {required}
        {disabled}
    >
        {@render children?.()}
    </select>
    {#if after}
        {@render after()}
    {/if}
</div>
