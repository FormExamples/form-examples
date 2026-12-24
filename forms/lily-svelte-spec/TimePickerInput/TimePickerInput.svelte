<script lang="ts">
    // TimePickerInput component
    //
    // A headless time picker that wraps a native <input type="time"> element,
    // allowing users to select a specific time of day. Often used alongside date
    // pickers in forms, scheduling tools, or booking systems. The native input
    // handles 12-hour/24-hour format based on the browser locale. Supports
    // two-way data binding and standard form validation attributes.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   value — string, default "". Current time value in HH:MM format; bindable with bind:value.
    //   required — boolean, default false. Whether a value is required for form submission.
    //   disabled — boolean, default false. Whether the input is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <TimePickerInput label="Appointment time" bind:value />
    //
    // Examples:
    //   <!-- Required departure time picker -->
    //   <TimePickerInput label="Departure time" bind:value required />
    //
    // Keyboard:
    //   - Tab: move focus to/from the time input
    //   - ArrowUp/ArrowDown: increment/decrement the focused time segment
    //   - ArrowLeft/ArrowRight: move between time segments
    //
    // Accessibility:
    //   - aria-label={label} provides an accessible name for the time input
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - Time format is locale-dependent via native browser behavior
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Uses $bindable() for two-way data binding on value
    //
    // References:
    //   - MDN input type="time": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time

    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";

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
        value?: string;
        required?: boolean;
        disabled?: boolean;
    } & Omit<SvelteHTMLElements["input"], "label" | "value" | "required" | "disabled"> = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    const initialValue = untrack(() => value);

    // A <label for> or a wrapping <label> names it too: element.labels finds both (tasks.md P85-T24).
    let element: HTMLInputElement | undefined = $state();

    $effect(() =>
        warnMissingName(
            "TimePickerInput",
            accessibleLabel,
            restProps["aria-labelledby"]?.trim(),
            element?.labels?.length,
        ),
    );
</script>

<!-- TimePickerInput.svelte -->
<input
    class={["time-picker-input", className]}
    bind:this={element}
    bind:value
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="time"
    aria-label={accessibleLabel}
    {@attach inputReset(restProps.form, (field) => (value = field.value))}
/>
