<script lang="ts">
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import { resolveLabel } from "../Label/resolve-label";
    import type { SvelteHTMLElements } from "svelte/elements";
    // MeasurementUnitInput component
    //
    // A headless text input for entering a measurement unit, such as "kg", "lb",
    // "cm", "inch", "F", or "C". A measurement unit is a standard quantity used
    // to express a physical measurement. The component renders an <input type="text">
    // with aria-label for accessible naming and a bindable value for reactive form
    // integration.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name for the input via aria-label.
    //   value — string, default "". Bindable measurement unit value via $bindable().
    //   required — boolean, default false. Whether the field is required.
    //   disabled — boolean, default false. Whether the field is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <MeasurementUnitInput label="Unit" bind:value />
    //
    // Examples:
    //   <!-- Basic unit input -->
    //   <MeasurementUnitInput label="Unit" bind:value />
    //
    //   <!-- Required unit input -->
    //   <MeasurementUnitInput label="Unit of measure" bind:value required />
    //
    // Keyboard:
    //   - Native <input type="text"> keyboard behavior (typing, selection, clipboard-copy-button).
    //
    // Accessibility:
    //   - aria-label provides the accessible name from the label prop
    //   - Supports required and disabled HTML states
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Part of the Input/View pattern; pairs with MeasurementUnitView
    //
    // References:
    //   - HTML input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text

    let {
        class: className = "",
        label,
        value = $bindable(""),
        required = false,
        disabled = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Bindable measurement unit value */
        value?: string;
        /** Whether the input is required */
        required?: boolean;
        /** Whether the input is disabled */
        disabled?: boolean;
    } & Omit<SvelteHTMLElements["input"], "label" | "value" | "required" | "disabled"> = $props();

    const initialValue = untrack(() => value);
</script>

<!-- MeasurementUnitInput.svelte -->
<input
    class={["measurement-unit-input", className]}
    bind:value
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="text"
    aria-label={resolveLabel(label, restProps["aria-label"])}
    {@attach inputReset(restProps.form, (field) => (value = field.value))}
/>
