<script lang="ts">
    // DateTimeNowInput component
    //
    // A headless component that wraps a native <input type="date">, <input type="time">,
    // and <button type="button"> inside a <div>. The "Now" button sets both inputs to the
    // current local date and time when clicked. Useful for event logging, timestamping,
    // incident reporting, and any scenario where users need to quickly capture the current
    // date and time or manually enter a specific date and time.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name for the wrapper group via aria-label.
    //   dateLabel — string, required. Accessible name for the date input via aria-label.
    //   timeLabel — string, required. Accessible name for the time input via aria-label.
    //   nowLabel — string, required. Accessible label and text for the "Now" button.
    //   The three come from the locale-translations packs: {...dateTimeNowInputLabels(pack)}.
    //   dateValue — string, default "". Bindable date string (format: YYYY-MM-DD).
    //   timeValue — string, default "". Bindable time string (format: HH:mm).
    //   required — boolean, default false. Whether the inputs are required.
    //   disabled — boolean, default false. Whether the inputs and button are disabled.
    //   ...restProps — additional HTML attributes spread onto the wrapper <div>.
    //
    // Syntax:
    //   <DateTimeNowInput label="Event time" dateLabel="Date" timeLabel="Time" nowLabel="Now" bind:dateValue bind:timeValue />
    //
    // Examples:
    //   <!-- Labels from a locale pack (@lilydesignsystem/svelte-locale-translations) -->
    //   <DateTimeNowInput label="Heure de l'événement" {...dateTimeNowInputLabels(fr)} bind:dateValue bind:timeValue />
    //
    //   <!-- Labels written by hand -->
    //   <DateTimeNowInput label="Event time" dateLabel="Date" timeLabel="Time" nowLabel="Now" bind:dateValue bind:timeValue />
    //
    //   <!-- Required and disabled -->
    //   <DateTimeNowInput label="Appointment" {...labels} bind:dateValue bind:timeValue required disabled={isLocked} />
    //
    // Keyboard:
    //   - Tab: Moves focus between the date input, time input, and "Now" button
    //   - Enter/Space on the "Now" button: Sets both inputs to the current date and time
    //   - Arrow keys: Navigate within the date and time picker fields (native browser behavior)
    //
    // Accessibility:
    //   - role="group" on the wrapper with aria-label for grouping
    //   - aria-label on the date input provides the accessible name
    //   - aria-label on the time input provides the accessible name
    //   - aria-label on the "Now" button describes its purpose
    //
    // Internationalization:
    //   - The label, dateLabel, timeLabel, and nowLabel props are the only user-facing strings
    //   - No default labels: a missing one leaves its control unnamed rather than in English.
    //     dateTimeNowInputLabels(pack) from the locale-translations package gives all three in 64 locales.
    //   - No other hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - restProps spread onto the wrapper <div>, not the inputs
    //
    // References:
    //   - MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date
    //   - MDN time input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time

    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label = undefined,
        dateLabel,
        timeLabel,
        nowLabel,
        dateValue = $bindable(""),
        timeValue = $bindable(""),
        required = false,
        disabled = false,
        ...restProps
    }: {
        /** The group's name; optional when aria-labelledby names it, and an empty label renders no aria-label (tasks.md P85-T24). */
        label?: string;
        dateLabel: string;
        timeLabel: string;
        nowLabel: string;
        dateValue?: string;
        timeValue?: string;
        required?: boolean;
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "dateLabel"
        | "timeLabel"
        | "nowLabel"
        | "dateValue"
        | "timeValue"
        | "required"
        | "disabled"
    > = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    let dateField: HTMLInputElement;
    const initialDateValue = untrack(() => dateValue);

    let timeField: HTMLInputElement;
    const initialTimeValue = untrack(() => timeValue);

    $effect(() =>
        warnMissingName("DateTimeNowInput", accessibleLabel, restProps["aria-labelledby"]?.trim()),
    );

    function handleNow(event: MouseEvent) {
        if (
            event.defaultPrevented ||
            disabled ||
            (event.currentTarget as HTMLButtonElement).matches(":disabled")
        )
            return;
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        dateValue = `${year}-${month}-${day}`;
        timeValue = `${hours}:${minutes}`;
    }
</script>

<!-- DateTimeNowInput.svelte -->
<div
    class={["date-time-now-input", className]}
    role="group"
    {...restProps}
    aria-label={accessibleLabel}
>
    <input
        type="date"
        aria-label={dateLabel}
        bind:this={dateField}
        bind:value={() => dateValue, (next) => (dateValue = dateField?.value ?? next)}
        defaultValue={initialDateValue}
        {@attach inputReset(null, (input) => (dateValue = input.value))}
        {required}
        {disabled}
    />
    <input
        type="time"
        aria-label={timeLabel}
        bind:this={timeField}
        bind:value={() => timeValue, (next) => (timeValue = timeField?.value ?? next)}
        defaultValue={initialTimeValue}
        {@attach inputReset(null, (input) => (timeValue = input.value))}
        {required}
        {disabled}
    />
    <button
        type="button"
        aria-label={nowLabel}
        onclick={handleNow}
        {disabled}
    >
        {nowLabel}
    </button>
</div>
