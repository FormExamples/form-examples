<script lang="ts">
    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    // TextInput component
    //
    // A headless single-line text input that wraps the native HTML <input type="text">
    // element. Used for entering short text values such as names, titles, or other
    // brief textual data. The component supports accessible labeling via aria-label
    // and two-way data binding through a bindable value prop.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name via aria-label.
    //   value — string, default "". Bindable text value; supports bind:value.
    //   required — boolean, default false. Whether the field is required.
    //   disabled — boolean, default false. Whether the field is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <TextInput label="Full name" bind:value />
    //
    // Examples:
    //   <!-- Required email field -->
    //   <TextInput label="Email" bind:value={email} required />
    //
    //   <!-- Disabled notes field -->
    //   <TextInput label="Notes" bind:value={notes} disabled />
    //
    // Keyboard:
    //   - None beyond native input behavior -- standard text editing keys
    //
    // Accessibility:
    //   - aria-label={label} provides an accessible name since no visible <label> is included
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Uses $bindable() for two-way data binding on value
    //   - Consumer can add placeholder, maxlength, pattern via restProps
    //
    // References:
    //   - MDN input type="text": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text

    let {
        class: className = "",
        label,
        value = $bindable(""),
        required = false,
        disabled = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T6). */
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

<!-- TextInput.svelte -->
<input
    class={["text-input", className]}
    bind:value
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="text"
    aria-label={accessibleLabel}
    {@attach inputReset(restProps.form, (field) => (value = field.value))}
/>
