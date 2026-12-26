<script lang="ts">
    // DateField component
    //
    // A date asked for as three parts, day, month and year (or fewer, by `precision`), in a <fieldset> named by its
    // <legend>, with optional helper text and an error message, all linked by generated
    // ids. It suits dates people know by heart, such as a date of birth. The order of the
    // parts and every label are the consumer's: there is no regional or English default.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. The legend, naming the whole date.
    //   dayLabel, monthLabel, yearLabel — string. The parts' labels; each is required when its part is shown.
    //   precision — "day" | "month" | "year", default "day". How much of the date is asked for: a day asks for all three
    //     parts; a month asks for month and year ("onset: March 2019"); a year asks for the year alone. A partial date is a
    //     real value (openEHR DV_DATE, FHIR), never padded with an invented day or month.
    //   order — "ymd" | "dmy" | "mdy", default "ymd" (ISO 8601). The order of the parts.
    //   value — string, default "". YYYY-MM-DD, YYYY-MM or YYYY (by precision) once its parts are filled, else "";
    //     bindable via bind:value. A new value fills the parts.
    //   name — string, optional. Base name: the parts are {name}-day, -month, -year.
    //   autocomplete — "bday", optional. A date of birth: the parts autocomplete as bday-day, -month, -year.
    //   description — string, optional. Helper text, linked from the fieldset.
    //   error — string, optional. Error message, linked from the fieldset and announced.
    //   required — boolean, default false. Every part is required.
    //   disabled — boolean, default false. The fieldset and its parts are disabled.
    //   id — string, optional. Base id: the parts are {id}-day, -month, -year.
    //   ...restProps — additional HTML attributes spread onto the <fieldset>.
    //
    // Syntax:
    //   <DateField label="Date of birth" dayLabel="Day" monthLabel="Month" yearLabel="Year" bind:value />
    //
    // Keyboard:
    //   - Tab moves between the parts; each is a native text field
    //
    // Accessibility:
    //   - <fieldset> + <legend> name the group, announced with each part
    //   - <label for> names each part
    //   - aria-describedby on the fieldset links the description and the error
    //   - aria-invalid="true" on each part while an error is shown
    //   - role="alert" on the error paragraph announces it
    //
    // Internationalization:
    //   - Every label is a prop, and the order is a prop: no English, no regional default
    //
    // References:
    //   - WAI Forms Tutorial, grouping controls: https://www.w3.org/WAI/tutorials/forms/grouping/
    //   - ISO 8601 calendar dates (YYYY-MM-DD)

    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack } from "svelte";
    import { warnMissingName, warnMissingProp } from "../dev-warning";

    import {
        dateParts,
        dateSequence,
        join,
        split,
        type Part,
        restoreDateFields,
    } from "../date-parts";
    import { descriptionIds } from "../Field/composite-aria";
    import { afterFormReset, formOwner } from "../after-form-reset";

    let {
        class: className = "",
        label,
        dayLabel,
        monthLabel,
        yearLabel,
        order = "ymd",
        precision = "day",
        value = $bindable(""),
        name = undefined,
        form = undefined,
        autocomplete = undefined,
        description = undefined,
        error = undefined,
        required = false,
        disabled = false,
        id = undefined,
        ...restProps
    }: {
        /** The legend, naming the whole date. */
        label: string;
        /** The day part's label; required when precision is "day". */
        dayLabel?: string;
        /** The month part's label; required unless precision is "year". */
        monthLabel?: string;
        /** The year part's label. */
        yearLabel: string;
        /** The order of the parts. Default "ymd" (ISO 8601). */
        order?: "ymd" | "dmy" | "mdy";
        /** How much of the date is asked for. Default "day" (all three parts). */
        precision?: "day" | "month" | "year";
        /** YYYY-MM-DD, YYYY-MM or YYYY (by precision) once its parts are filled, else "". Bindable. */
        value?: string;
        /** Base name: the parts are {name}-day, {name}-month, {name}-year. */
        name?: string;
        form?: string;
        /** "bday" for a date of birth: the parts autocomplete as bday-day, bday-month, bday-year. */
        autocomplete?: "bday";
        /** Helper text, linked from the fieldset. */
        description?: string;
        /** Error message, linked from the fieldset and announced. */
        error?: string;
        /** Every part is required. */
        required?: boolean;
        /** The fieldset and its parts are disabled. */
        disabled?: boolean;
        /** Base id for the parts; auto-generated if omitted. */
        id?: string;
    } & Omit<
        SvelteHTMLElements["fieldset"],
        | "label"
        | "dayLabel"
        | "monthLabel"
        | "yearLabel"
        | "order"
        | "precision"
        | "value"
        | "name"
        | "form"
        | "autocomplete"
        | "description"
        | "error"
        | "required"
        | "disabled"
        | "id"
    > = $props();

    $effect(() =>
        warnMissingName("DateField", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );
    $effect(() => {
        if (shown.includes("day"))
            warnMissingProp("DateField", "dayLabel", dayLabel, "the day part needs a label.");
        if (shown.includes("month"))
            warnMissingProp("DateField", "monthLabel", monthLabel, "the month part needs a label.");
    });

    const uid = $props.id();
    let baseId = $derived(id ?? `date-field-${uid}`);
    let descriptionId = $derived(`${baseId}-desc`);
    let errorId = $derived(`${baseId}-error`);
    let describedBy = $derived(
        descriptionIds(
            description ? descriptionId : undefined,
            error ? errorId : undefined,
            restProps["aria-describedby"],
        ),
    );

    const shown = $derived(dateParts(precision));
    const initial = untrack(() => value);
    let parts = $state(untrack(() => split(initial, shown)));
    let previous = untrack(() => shown);

    $effect(() => {
        // Keep a partial edit when the parent echoes the emitted value.
        const next = value;
        const fields = shown;
        if (fields !== previous || next !== untrack(() => join(parts, fields))) {
            parts = split(next, fields);
        }
        previous = fields;
    });

    let pending: ReturnType<typeof afterFormReset> | undefined;
    let root: HTMLFieldSetElement | undefined = $state();
    // Derived, so a render that leaves the form the same keeps the listener, and a reset still waiting in it (P99-T15).
    const owner = $derived(formOwner(root, form));
    $effect(() => {
        if (!owner) return;
        pending = afterFormReset(owner, () => {
            const restored = split(initial, shown);
            value = restored.year ? initial : "";
            parts = restored;
            restoreDateFields(root, restored, shown);
        });
        return () => {
            pending?.();
            pending = undefined;
        };
    });

    function update(part: Part, text: string) {
        const reset = pending?.takeReset();
        const base = reset ? split(initial, shown) : parts;
        parts = { ...base, [part]: text };
        if (reset) restoreDateFields(root, parts, shown);
        value = join(parts, shown);
    }

    const labels = $derived({ day: dayLabel, month: monthLabel, year: yearLabel });
    const sequence = $derived(dateSequence(order, shown));
</script>

<!-- DateField.svelte -->
<fieldset
    bind:this={root}
    {form}
    class={["date-field", className]}
    data-precision={precision === "day" ? undefined : precision}
    {disabled}
    {...restProps}
    aria-describedby={describedBy}
>
    <legend>{label}</legend>
    {#each sequence as part (part)}
        <label for={`${baseId}-${part}`}>{labels[part]}</label>
        <input
            {form}
            class={`date-field-${part}`}
            id={`${baseId}-${part}`}
            name={name ? `${name}-${part}` : undefined}
            type="text"
            inputmode="numeric"
            autocomplete={autocomplete === "bday" ? `bday-${part}` : undefined}
            maxlength={part === "year" ? 4 : 2}
            value={parts[part]}
            oninput={(event) => update(part, event.currentTarget.value)}
            {required}
            aria-invalid={error ? true : undefined}
        />
    {/each}
    {#if description}
        <p id={descriptionId}>{description}</p>
    {/if}
    {#if error}
        <p
            id={errorId}
            role="alert"
        >
            {error}
        </p>
    {/if}
</fieldset>
