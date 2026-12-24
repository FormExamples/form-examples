<script lang="ts">
    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    // NumberInput component
    //
    // A headless numeric input that wraps a native <input type="number"> element
    // with accessible labelling and optional min, max, and step constraints. It
    // provides a bindable numeric value for two-way data flow. Commonly used for
    // quantity selectors, age inputs, price fields, and configuration values.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name for the input via aria-label.
    //   value — number | undefined, default undefined. Current numeric value; bindable.
    //   min — number, optional. Minimum allowed value.
    //   max — number, optional. Maximum allowed value.
    //   step — number, optional. Increment/decrement step size.
    //   required — boolean, default false. Whether the input is required.
    //   disabled — boolean, default false. Whether the input is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <NumberInput label="Quantity" bind:value />
    //
    // Examples:
    //   <!-- Number input with constraints -->
    //   <NumberInput label="Quantity" bind:value min={0} max={100} step={1} />
    //
    //   <!-- Required number input -->
    //   <NumberInput label="Age" bind:value required />
    //
    // Keyboard:
    //   - Up Arrow: increment value by step (native browser behavior)
    //   - Down Arrow: decrement value by step (native browser behavior)
    //
    // Accessibility:
    //   - aria-label provides an accessible name describing the input purpose
    //   - Implicit spinbutton role from <input type="number">
    //   - Native validation via min, max, and step attributes
    //
    // Internationalization:
    //   - The label prop is the only user-facing text; no hardcoded strings
    //   - Consumer can pass placeholder via restProps for localized hint text
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses $bindable(undefined) for value, not $bindable(0)
    //   - Do not wrap in a <div> — renders a bare <input> element
    //
    // References:
    //   - HTML number input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/number
    //   - WAI-ARIA spinbutton role: https://www.w3.org/TR/wai-aria-1.2/#spinbutton

    let {
        class: className = "",
        label,
        value = $bindable(undefined),
        min = undefined,
        max = undefined,
        step = undefined,
        required = false,
        disabled = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        value?: number | undefined;
        min?: number;
        max?: number;
        step?: number;
        required?: boolean;
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["input"],
        "label" | "value" | "min" | "max" | "step" | "required" | "disabled"
    > = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    const initialValue = untrack(() => value);
</script>

<!-- NumberInput.svelte -->
<input
    class={["number-input", className]}
    bind:value={() => value ?? null, (next) => (value = next ?? undefined)}
    {min}
    {max}
    {step}
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="number"
    aria-label={accessibleLabel}
    {@attach inputReset(
        restProps.form,
        (field) => (value = field.value === "" ? undefined : field.valueAsNumber),
    )}
/>
