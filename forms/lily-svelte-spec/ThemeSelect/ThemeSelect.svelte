<script lang="ts">
    // ThemeSelect component
    //
    // A headless theme selection control that renders a native <select> dropdown
    // for choosing between visual themes or color schemes. Commonly used for
    // light, dark, high-contrast, or system-default theme options. The consumer
    // provides <option> elements as children and is responsible for applying the
    // selected theme value to the page.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   value — string, bindable. Omit to use the native option selection.
    //   children — Snippet, required. ThemeSelectOption elements representing available themes.
    //   ...restProps — additional HTML attributes spread onto the <select>.
    //
    // Syntax:
    //   <ThemeSelect label="Theme" bind:value>...</ThemeSelect>
    //
    // Examples:
    //   <!-- theme select with multiple schemes -->
    //   <ThemeSelect label="Color scheme" bind:value={theme}>
    //     <ThemeSelectOption value="light">Light</ThemeSelectOption>
    //     <ThemeSelectOption value="dark">Dark</ThemeSelectOption>
    //     <ThemeSelectOption value="high-contrast">High Contrast</ThemeSelectOption>
    //     <ThemeSelectOption value="system">System Default</ThemeSelectOption>
    //   </ThemeSelect>
    //
    // Keyboard:
    //   - Tab: moves focus to the select element (native behavior)
    //   - Space/Enter: opens the dropdown (native behavior)
    //   - ArrowUp/ArrowDown: navigates through options (native behavior)
    //   - Escape: closes the dropdown (native behavior)
    //
    // Accessibility:
    //   - aria-label={label} provides an accessible name since no visible <label> is included
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - Option text is consumer-provided and can be localized
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Consumer applies the selected theme value to the page
    //   - Uses $bindable() for two-way data binding on value
    //
    // References:
    //   - MDN select element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select
    //   - WCAG 1.4.12 Text Spacing: https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html

    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack, type Snippet } from "svelte";
    import { resolveLabel } from "../Label/resolve-label";
    import { syncIsolatedReset } from "../Form/isolated-reset";

    let {
        class: className = "",
        label,
        value = $bindable(),
        children,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Selected theme. Bindable. */
        value?: string;
        /** ThemeSelectOption elements. */
        children: Snippet;
    } & Omit<SvelteHTMLElements["select"], "label" | "value" | "children"> = $props();

    let element = $state<HTMLSelectElement>();
    // Leave the options' selected attributes alone when the consumer omits value.
    const singleSelection = { multiple: false };
    const defaults = untrack(() => (value === undefined ? {} : { defaultValue: value }));

    $effect(() => {
        return syncIsolatedReset(element!, (field) => (value = field.value), restProps.form)
            ?.destroy;
    });
</script>

<!-- ThemeSelect.svelte -->
<select
    class={["theme-select", className]}
    bind:this={element}
    bind:value
    {...defaults}
    {...restProps}
    {...singleSelection}
    aria-label={resolveLabel(label, restProps["aria-label"])}
>
    {@render children?.()}
</select>
