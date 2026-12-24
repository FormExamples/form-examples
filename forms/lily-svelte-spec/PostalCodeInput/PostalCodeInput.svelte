<script lang="ts">
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import { resolveLabel } from "../Label/resolve-label";
    import type { SvelteHTMLElements } from "svelte/elements";
    // PostalCodeInput component
    //
    // A headless text input for entering postal or ZIP codes with
    // autocomplete="postal-code" for browser autofill support. It renders a native
    // <input type="text"> (not type="number", since postal codes may contain letters
    // or dashes) with a bindable value for two-way data binding. Commonly used in
    // address forms, checkout flows, shipping calculators, and location-based inputs.
    // Pairs with PostalCodeView for the Input/View pattern.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   value — string, default "". Current postal code value; bindable with bind:value.
    //   required — boolean, default false. Whether the field is required.
    //   disabled — boolean, default false. Whether the field is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <PostalCodeInput label="Postal code" bind:value />
    //
    // Examples:
    //   <!-- Basic postal code input -->
    //   <PostalCodeInput label="Postal code" bind:value />
    //
    //   <!-- Required ZIP code input -->
    //   <PostalCodeInput label="ZIP code" bind:value={zipCode} required />
    //
    //   <!-- UK postcode with placeholder -->
    //   <PostalCodeInput label="Postcode" bind:value={postcode} placeholder="SW1A 1AA" />
    //
    // Keyboard:
    //   None beyond native input behavior — standard text editing keys
    //   (typing, backspace, selection, clipboard-copy-button shortcuts) handled by the browser.
    //
    // Accessibility:
    //   - aria-label provides an accessible name since no visible <label> is included
    //   - autocomplete="postal-code" hints browser autofill for postal code fields
    //
    // Internationalization:
    //   - The label prop is the only user-facing text; no hardcoded strings
    //   - Consumer can pass pattern, placeholder, and maxlength via restProps for locale-specific formats
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses type="text" not type="number" to support alphanumeric postal codes
    //   - Do not wrap in a <div> — renders a bare <input> element
    //   - Do not add postal code validation — consumer handles format checking
    //
    // References:
    //   - HTML autocomplete attribute: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete
    //   - MDN input type="text": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text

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
        /** Current value. Bindable. */
        value?: string;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    } & Omit<SvelteHTMLElements["input"], "label" | "value" | "required" | "disabled"> = $props();

    const initialValue = untrack(() => value);
</script>

<!-- PostalCodeInput.svelte -->
<input
    class={["postal-code-input", className]}
    autocomplete="postal-code"
    bind:value
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="text"
    aria-label={resolveLabel(label, restProps["aria-label"])}
    {@attach inputReset(restProps.form, (field) => (value = field.value))}
/>
