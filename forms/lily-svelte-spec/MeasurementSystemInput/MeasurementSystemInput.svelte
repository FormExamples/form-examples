<script lang="ts">
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import { resolveLabel } from "../Label/resolve-label";
    import type { SvelteHTMLElements } from "svelte/elements";
    // MeasurementSystemInput component
    //
    // A headless text input for entering a measurement system name, such as
    // "metric", "imperial", or "SI". A measurement system is a collection of
    // units and rules for measuring physical quantities. The component renders
    // an <input type="text"> with aria-label for accessible naming and a bindable
    // value for reactive form integration.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name for the input via aria-label.
    //   value — string, default "". Bindable measurement system name via $bindable().
    //   required — boolean, default false. Whether the field is required.
    //   disabled — boolean, default false. Whether the field is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <MeasurementSystemInput label="Measurement system" bind:value />
    //
    // Examples:
    //   <!-- Basic measurement system input -->
    //   <MeasurementSystemInput label="Measurement system" bind:value />
    //
    //   <!-- Required system input -->
    //   <MeasurementSystemInput label="System" bind:value required />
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
    //   - Part of the Input/View pattern; pairs with MeasurementSystemView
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
        /** Bindable measurement system name */
        value?: string;
        /** Whether the input is required */
        required?: boolean;
        /** Whether the input is disabled */
        disabled?: boolean;
    } & Omit<SvelteHTMLElements["input"], "label" | "value" | "required" | "disabled"> = $props();

    const initialValue = untrack(() => value);
</script>

<!-- MeasurementSystemInput.svelte -->
<input
    class={["measurement-system-input", className]}
    bind:value
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="text"
    aria-label={resolveLabel(label, restProps["aria-label"])}
    {@attach inputReset(restProps.form, (field) => (value = field.value))}
/>
