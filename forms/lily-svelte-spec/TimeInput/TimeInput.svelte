<script lang="ts">
    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    // TimeInput component
    //
    // A headless time input using the native HTML <input type="time"> element.
    // Renders a time picker control appropriate to the user's browser and OS,
    // allowing users to enter hours and minutes in a localized format. Commonly
    // used for scheduling interfaces, appointment forms, event planners, and any
    // form requiring time-of-day entry. The value uses HH:MM format (24-hour).
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   value — string, default "". Bindable time value in HH:MM format; supports bind:value.
    //   required — boolean, default false. Whether the field is required.
    //   disabled — boolean, default false. Whether the field is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <TimeInput label="Start time" bind:value />
    //
    // Examples:
    //   <!-- Time input with min/max constraints -->
    //   <TimeInput label="Deadline" bind:value={deadline} min="09:00" max="17:00" />
    //
    // Keyboard:
    //   - Arrow keys: adjust hours/minutes, Tab between segments (native behavior)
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
    //   - Consumer can add min, max, step via restProps
    //
    // References:
    //   - MDN input type="time": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time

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

<!-- TimeInput.svelte -->
<input
    class={["time-input", className]}
    bind:value
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="time"
    aria-label={accessibleLabel}
    {@attach inputReset(restProps.form, (field) => (value = field.value))}
/>
