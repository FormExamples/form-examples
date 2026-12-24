<script lang="ts">
    // MultiSelect component
    //
    // A headless multiple-choice select wrapping the native <select multiple>.
    // The value is an array of the selected option values.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   value — string[], default []. Bindable selected option values.
    //   size — number, optional. Number of visible rows.
    //   required, disabled — boolean, default false.
    //   children — Snippet. Option elements.
    //   ...restProps — additional HTML attributes spread onto the <select>.
    //
    // Syntax:
    //   <MultiSelect label="Toppings" bind:value><Option value="a">A</Option></MultiSelect>
    //
    // Keyboard:
    //   - Native only: arrows move, Shift/Ctrl+arrows and Space extend/toggle selection
    //
    // Accessibility:
    //   - aria-label={label} provides the accessible name
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //
    // Claude rules:
    //   - Headless: no CSS; native keyboard only; uses $bindable() on value
    import { resolveLabel } from "../Label/resolve-label";
    import { untrack, type Snippet } from "svelte";
    import { syncIsolatedReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label,
        value = $bindable([]),
        size = undefined,
        required = false,
        disabled = false,
        children,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Selected option values. Bindable. */
        value?: string[];
        /** Number of visible rows. */
        size?: number;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
        /** Option elements to render inside. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["select"],
        "label" | "value" | "size" | "required" | "disabled" | "children"
    > = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    // A <label for> or a wrapping <label> names it too: element.labels finds both (tasks.md P85-T24).
    let element: HTMLSelectElement | undefined = $state();

    const initialValue = untrack(() => [...value]);

    $effect(() => {
        return syncIsolatedReset(
            element!,
            (field) => (value = Array.from(field.selectedOptions, (option) => option.value)),
            restProps.form,
        )?.destroy;
    });

    $effect(() =>
        warnMissingName(
            "MultiSelect",
            accessibleLabel,
            restProps["aria-labelledby"]?.trim(),
            element?.labels?.length,
        ),
    );
</script>

<!-- MultiSelect.svelte -->
<select
    class={["multi-select", className]}
    bind:this={element}
    {size}
    bind:value
    defaultValue={initialValue}
    {required}
    {disabled}
    {...restProps}
    multiple
    aria-label={accessibleLabel}
>
    {@render children?.()}
</select>
