<script lang="ts">
    // DateRange component
    //
    // A headless date range providing paired start and end date inputs within a
    // semantic <fieldset>. It allows users to specify a span of time using two native
    // <input type="date"> elements, each with its own accessible label. Both values
    // support two-way binding for reactive state management. Commonly used in booking
    // forms, search filters, reporting interfaces, and scheduling tools.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible group label applied to the fieldset via aria-label.
    //   startLabel — string, required. Accessible label for the start date input.
    //   endLabel — string, required. Accessible label for the end date input.
    //   start — string, default "". Start date value in YYYY-MM-DD format; bindable.
    //   end — string, default "". End date value in YYYY-MM-DD format; bindable.
    //   ...restProps — additional HTML attributes spread onto the <fieldset>.
    //
    // Syntax:
    //   <DateRange label="Trip dates" startLabel="Departure" endLabel="Return" bind:start bind:end />
    //
    // Examples:
    //   <!-- Date range for a project timeline -->
    //   <DateRange
    //     label="Project timeline"
    //     startLabel="Start date"
    //     endLabel="End date"
    //     bind:start
    //     bind:end
    //   />
    //
    // Keyboard:
    //   - Tab: Move focus between the start and end date inputs
    //   - Arrow keys: Navigate within date picker fields (native browser behavior)
    //
    // Accessibility:
    //   - aria-label on <fieldset> provides an accessible group name for the date range pair
    //   - aria-label on each input provides individual accessible names
    //
    // Internationalization:
    //   - The label, startLabel, and endLabel props provide all text; no hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Both start and end use $bindable() for two-way binding
    //   - Uses <fieldset> to semantically group the paired date inputs
    //
    // References:
    //   - MDN input type="date": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date
    //   - MDN fieldset element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset

    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label = undefined,
        startLabel,
        endLabel,
        start = $bindable(""),
        end = $bindable(""),
        ...restProps
    }: {
        /** The group's name; optional when aria-labelledby names it, and an empty label renders no aria-label (tasks.md P85-T24). */
        label?: string;
        /** Start date label. */
        startLabel: string;
        /** End date label. */
        endLabel: string;
        /** Start date value. Bindable. */
        start?: string;
        /** End date value. Bindable. */
        end?: string;
    } & Omit<
        SvelteHTMLElements["fieldset"],
        "label" | "startLabel" | "endLabel" | "start" | "end"
    > = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    const initialStart = untrack(() => start);
    const initialEnd = untrack(() => end);

    $effect(() =>
        warnMissingName("DateRange", accessibleLabel, restProps["aria-labelledby"]?.trim()),
    );
</script>

<!-- DateRange.svelte -->
<fieldset
    class={["date-range", className]}
    {...restProps}
    aria-label={accessibleLabel}
>
    <input
        class="date-input"
        type="date"
        aria-label={startLabel}
        bind:value={start}
        defaultValue={initialStart}
        form={restProps.form}
        {@attach inputReset(restProps.form, (field) => (start = field.value))}
    />
    <input
        class="date-input"
        type="date"
        aria-label={endLabel}
        bind:value={end}
        defaultValue={initialEnd}
        form={restProps.form}
        {@attach inputReset(restProps.form, (field) => (end = field.value))}
    />
</fieldset>
