<script lang="ts">
    import { resolveLabel } from "../Label/resolve-label";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    // Input component
    //
    // A foundational form input component for text entry with accessible labeling and
    // two-way value binding. Renders a native <input> element supporting various HTML
    // input types such as text, email, password, number, search, and more. Provides
    // required and disabled attributes and spreads additional props for full consumer control.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name applied via aria-label.
    //   value — string, default "". Bindable current input value via bind:value.
    //   type — string, default "text". HTML input type attribute (e.g., "text", "email", "password", "number").
    //   required — boolean, default false. Whether the input is required for form submission.
    //   disabled — boolean, default false. Whether the input is disabled.
    //   ...restProps — additional HTML attributes spread onto the input element.
    //
    // Syntax:
    //   <Input label="Search" bind:value />
    //
    // Examples:
    //   <!-- Basic text input -->
    //   <Input label="Search" bind:value />
    //
    //   <!-- Required name input -->
    //   <Input label="Name" bind:value type="text" required />
    //
    //   <!-- Email input with disabled state -->
    //   <Input label="Email address" bind:value type="email" required disabled={isSubmitting} />
    //
    // Keyboard:
    //   - Tab: Focus the input (native browser behavior)
    //   - Standard text editing keys are supported natively
    //
    // Accessibility:
    //   - aria-label provides an accessible name since there is no built-in visible <label> element
    //   - Consumer can add aria-describedby for linked hint text
    //
    // Internationalization:
    //   - The label prop allows localized accessible names; no hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses $bindable("") for two-way binding of the input text
    //   - Consumer can pass placeholder, maxlength, pattern, etc. via restProps
    //
    // References:
    //   - MDN Input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input
    //   - WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/

    let {
        class: className = "",
        label,
        value = $bindable(""),
        type = "text",
        required = false,
        disabled = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        value?: string;
        type?: string;
        required?: boolean;
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["input"],
        "label" | "value" | "type" | "required" | "disabled"
    > = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    // Svelte binds numeric controls as numbers or null. Use that representation
    // internally so editing a decimal doesn't rewrite the field on every key.
    function readValue() {
        if (type === "number" || type === "range") return value === "" ? null : Number(value);
        return value;
    }
</script>

<!-- Input.svelte -->
<input
    class={["input", className]}
    {type}
    bind:value={readValue, (next) => (value = next == null ? "" : String(next))}
    {required}
    {disabled}
    {...restProps}
    aria-label={accessibleLabel}
    {@attach inputReset(restProps.form, (input) => (value = input.value))}
/>
