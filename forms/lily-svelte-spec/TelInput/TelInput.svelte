<script lang="ts">
    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    // TelInput component
    //
    // A headless telephone input using the native HTML <input type="tel"> element.
    // Provides accessible labeling via aria-label and browser autofill support via
    // autocomplete="tel". Commonly used in contact forms, registration flows, and
    // profile editors. Supports two-way data binding through a bindable value prop.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name for the input via aria-label.
    //   value — string, default "". Bindable telephone number value.
    //   required — boolean, default false. Whether the field is required for form submission.
    //   disabled — boolean, default false. Whether the field is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <TelInput label="Phone number" bind:value />
    //
    // Examples:
    //   <!-- Required phone input -->
    //   <TelInput label="Mobile" bind:value required />
    //
    // Keyboard:
    //   - Native <input type="tel"> keyboard behavior (Tab to focus, type to enter digits)
    //
    // Accessibility:
    //   - aria-label provides the accessible name for the input
    //   - autocomplete="tel" enables browser and password manager autofill
    //   - required and disabled states are conveyed to assistive technology
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Uses $bindable() for two-way data binding on value
    //   - Consumer can add placeholder, pattern, maxlength via restProps
    //
    // References:
    //   - HTML tel input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/tel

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
        /** Bindable telephone number value */
        value?: string;
        /** Whether the input is required */
        required?: boolean;
        /** Whether the input is disabled */
        disabled?: boolean;
    } & Omit<SvelteHTMLElements["input"], "label" | "value" | "required" | "disabled"> = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    const initialValue = untrack(() => value);
</script>

<!-- TelInput.svelte -->
<input
    class={["tel-input", className]}
    bind:value
    autocomplete="tel"
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="tel"
    aria-label={accessibleLabel}
    {@attach inputReset(restProps.form, (field) => (value = field.value))}
/>
