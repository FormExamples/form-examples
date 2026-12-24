<script lang="ts">
    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    // UrlInput component
    //
    // A headless URL input using the native HTML <input type="url"> element, which
    // provides built-in URL validation and may trigger URL-specific keyboard layouts
    // on mobile devices. Commonly used in profile forms, link submission pages, and
    // any context where users need to enter a valid web address. The browser's
    // built-in validation ensures the entered value matches URL format.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   value — string, default "". Bindable URL value; supports bind:value.
    //   required — boolean, default false. Whether the field is required.
    //   disabled — boolean, default false. Whether the field is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <UrlInput label="Website URL" bind:value />
    //
    // Examples:
    //   <!-- Required portfolio URL -->
    //   <UrlInput label="Portfolio link" bind:value={portfolioUrl} required />
    //
    // Keyboard:
    //   - None beyond native text input behavior
    //
    // Accessibility:
    //   - aria-label={label} provides the accessible name since no visible label is associated
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Uses $bindable() for two-way data binding on value
    //   - Browser validates URL format including protocol on form submission
    //
    // References:
    //   - MDN input type="url": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/url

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

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    const initialValue = untrack(() => value);
</script>

<!-- UrlInput.svelte -->
<input
    class={["url-input", className]}
    bind:value
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="url"
    aria-label={accessibleLabel}
    {@attach inputReset(restProps.form, (field) => (value = field.value))}
/>
