<script lang="ts">
    // MultiSelectWithExtras component
    //
    // A headless multiple-choice select with optional content before and after the
    // native <select multiple>, inside a wrapper <div>. Same shape as SelectWithExtras.
    //
    // Props:
    //   className — string, optional. CSS class on the wrapper.
    //   label — string, optional. Accessible name via aria-label on the <select>.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   value — string[], default []. Bindable selected option values.
    //   size — number, optional. Number of visible rows.
    //   required, disabled — boolean, default false.
    //   children — Snippet. Option elements.
    //   before, after — Snippet, optional. Content around the select.
    //   ...restProps — additional HTML attributes spread onto the wrapper <div>.
    //
    // Keyboard:
    //   - Native only
    //
    // Accessibility:
    //   - aria-label={label} on the <select> provides the accessible name
    //
    // Claude rules:
    //   - Headless: no CSS; uses $bindable() on value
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
        value = $bindable([]),
        size = undefined,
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
        /** Selected option values. Bindable. */
        value?: string[];
        /** Number of visible rows. */
        size?: number;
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
        | "size"
        | "required"
        | "disabled"
        | "children"
        | "before"
        | "after"
    > = $props();

    let element = $state<HTMLSelectElement>();
    $effect(() => {
        return syncIsolatedReset(
            element!,
            (field) => (value = Array.from(field.selectedOptions, (option) => option.value)),
            form,
        )?.destroy;
    });

    const aria = $derived(compositeAria(restProps, { label, inputId, labelledBy }));
    const initialValue = untrack(() => [...value]);

    $effect(() =>
        warnMissingName(
            "MultiSelectWithExtras",
            label,
            inputId,
            labelledBy,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );
</script>

<!-- MultiSelectWithExtras.svelte -->
<div
    class={["multi-select-with-extras", className]}
    {...restProps}
    {...aria.wrapper}
>
    {#if before}
        {@render before()}
    {/if}
    <select
        multiple
        id={inputId}
        {name}
        {form}
        bind:this={element}
        {...aria.control}
        {size}
        bind:value
        defaultValue={initialValue}
        {required}
        {disabled}
    >
        {@render children?.()}
    </select>
    {#if after}
        {@render after()}
    {/if}
</div>
