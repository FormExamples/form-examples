<script lang="ts">
    // WeekInput component
    //
    // A headless week input using the native HTML <input type="week"> element.
    // Renders a week picker control for selecting a specific week of the year,
    // with values in ISO 8601 YYYY-Www format (e.g., "2024-W01"). Useful for
    // scheduling applications, time tracking systems, reporting tools, and any
    // scenario where data is organized by week rather than by specific date.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   value — string, default "". Bindable week value in YYYY-Www format; supports bind:value.
    //   required — boolean, default false. Whether the field is required.
    //   disabled — boolean, default false. Whether the field is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <WeekInput label="Select week" bind:value />
    //
    // Examples:
    //   <!-- Required report week selector -->
    //   <WeekInput label="Report week" bind:value={selectedWeek} required />
    //
    // Keyboard:
    //   - ArrowUp/ArrowDown: adjust the focused segment (year or week number)
    //   - ArrowLeft/ArrowRight: move between year and week segments
    //   - Enter: confirm selection (native behavior, varies by browser)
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
    //   - Browser support varies; some render native picker, others fall back to text input
    //
    // References:
    //   - MDN input type="week": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/week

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
        /** Current value. Bindable. */
        value?: string;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    } & Omit<SvelteHTMLElements["input"], "label" | "value" | "required" | "disabled"> = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    const initialValue = untrack(() => value);

    // A <label for> or a wrapping <label> names it too: element.labels finds both (tasks.md P85-T24).
    let element: HTMLInputElement | undefined = $state();

    $effect(() =>
        warnMissingName(
            "WeekInput",
            accessibleLabel,
            restProps["aria-labelledby"]?.trim(),
            element?.labels?.length,
        ),
    );
</script>

<!-- WeekInput.svelte -->
<input
    class={["week-input", className]}
    bind:this={element}
    bind:value
    {required}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    type="week"
    aria-label={accessibleLabel}
    {@attach inputReset(restProps.form, (field) => (value = field.value))}
/>
