<script lang="ts">
    // TextInputWithSearch component
    //
    // A headless component that wraps a native <input type="text"> and
    // <button type="button"> inside a <div role="search">. The search button
    // triggers a callback with the current input value. Pressing Enter in the
    // input also triggers the search. Useful for search bars, filter inputs,
    // lookup fields, and any interface with an explicit search action.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name for the search region via aria-label.
    //   inputLabel — string, required. No default: the words are yours. Accessible name for the text input.
    //   searchLabel — string, required. No default: the words are yours. Accessible label and text for the search button.
    //   value — string, default "". Bindable text input value.
    //   placeholder — string, optional. Placeholder text for the input.
    //   onsearch — (value: string) => void, optional. Callback when search is triggered.
    //   required — boolean, default false. Whether the input is required.
    //   disabled — boolean, default false. Whether the input and button are disabled.
    //   ...restProps — additional HTML attributes spread onto the wrapper <div>.
    //
    // Syntax:
    //   <TextInputWithSearch label="Site search" inputLabel="Query" searchLabel="Search" onsearch={handleSearch} bind:value />
    //
    // Keyboard:
    //   - Tab: Moves focus between input and search button
    //   - Enter in input: Triggers search
    //   - Enter/Space on button: Triggers search
    //
    // Accessibility:
    //   - role="search" on wrapper for search landmark
    //   - aria-label on region, input, and button
    //
    // Internationalization:
    //   - label, inputLabel, searchLabel, placeholder are the only user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - restProps spread onto the wrapper <div>, not the input
    //
    // References:
    //   - WAI-ARIA search role: https://www.w3.org/TR/wai-aria-1.2/#search

    import { untrack } from "svelte";
    import { syncIsolatedReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label = undefined,
        inputLabel,
        searchLabel,
        value = $bindable(""),
        placeholder = undefined,
        onsearch = undefined,
        required = false,
        disabled = false,
        ...restProps
    }: {
        /** The group's name; optional when aria-labelledby names it, and an empty label renders no aria-label (tasks.md P85-T24). */
        label?: string;
        inputLabel: string;
        searchLabel: string;
        value?: string;
        placeholder?: string;
        onsearch?: (value: string) => void;
        required?: boolean;
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "inputLabel"
        | "searchLabel"
        | "value"
        | "placeholder"
        | "onsearch"
        | "required"
        | "disabled"
    > = $props();

    $effect(() =>
        warnMissingName(
            "TextInputWithSearch",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    const initialValue = untrack(() => value);
    let field: HTMLInputElement;

    function handleSearch() {
        if (field.matches(":disabled") || !field.reportValidity()) return;
        onsearch?.(field.value);
    }

    function handleKeydown(event: KeyboardEvent) {
        // Enter can confirm an input method candidate. Some browsers report
        // key code 229 even after the composition has just ended.
        if (
            event.key !== "Enter" ||
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229 ||
            disabled
        )
            return;
        event.preventDefault();
        handleSearch();
    }
</script>

<!-- TextInputWithSearch.svelte -->
<div
    class={["text-input-with-search", className]}
    role="search"
    aria-label={label || undefined}
    {...restProps}
>
    <input
        bind:this={field}
        type="text"
        aria-label={inputLabel}
        bind:value
        defaultValue={initialValue}
        use:syncIsolatedReset={(input) => (value = input.value)}
        {placeholder}
        {required}
        {disabled}
        onkeydown={handleKeydown}
    />
    <button
        type="button"
        aria-label={searchLabel}
        onclick={handleSearch}
        {disabled}
    >
        {searchLabel}
    </button>
</div>
