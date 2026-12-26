<script lang="ts">
    // QuantityInputDiv component
    //
    // A quantity entered as a number and a unit (tasks.md P29-T8, spec/lessons/openehr item 12): a group holding a
    // labelled number input and, when there is more than one unit, a labelled unit <select>; with one unit the unit is
    // text, linked to the number by aria-describedby. Each unit carries its own min, max and step, and the number input
    // takes the limits of the unit chosen, so "0 to 300 kg" and "0 to 660 lb" are both enforced by the browser's own
    // validation. Nothing is converted: changing the unit keeps the number as typed.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. The group's name ("Weight").
    //   magnitudeLabel — string, required. The number input's label ("Amount").
    //   unitLabel — string, required when there is more than one unit. The unit select's label ("Unit").
    //   units — { value, label, min?, max?, step? }[], required. The units offered, in the consumer's words; the first is
    //     the default.
    //   magnitude — string, default "". The number as typed; bindable.
    //   unit — string, default the first unit's value. The unit chosen; bindable.
    //   name — string, optional. Base name: the fields are {name}-magnitude and {name}-unit.
    //   required, disabled — boolean, default false.
    //   id — string, optional. Base id: the fields are {id}-magnitude and {id}-unit.
    //   ...restProps — additional HTML attributes spread onto the <div>.
    //
    // Keyboard:
    //   - Tab moves between the number and the unit; each is a native control
    //
    // Accessibility:
    //   - role="group" with aria-label names the pair; each control has a visible <label for>
    //   - A single unit is text linked by aria-describedby, so it is read with the number
    //
    // References:
    //   - openEHR DV_QUANTITY: https://specifications.openehr.org/releases/RM/latest/data_types.html
    //   - WAI Forms Tutorial, grouping controls: https://www.w3.org/WAI/tutorials/forms/grouping/
    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack } from "svelte";
    import { resetEdits } from "../Form/isolated-reset";
    import { formOwner } from "../after-form-reset";
    import { warnMissingName, warnMissingProp } from "../dev-warning";

    type Unit = { value: string; label: string; min?: number; max?: number; step?: number | "any" };

    let {
        class: className = "",
        label = undefined,
        magnitudeLabel,
        unitLabel,
        units = [],
        magnitude = $bindable(""),
        unit = $bindable(units[0]?.value ?? ""),
        name = undefined,
        form = undefined,
        required = false,
        disabled = false,
        id = undefined,
        ...restProps
    }: {
        /** The group's name; optional when aria-labelledby names it, and an empty label renders no aria-label (tasks.md P85-T24). */
        label?: string;
        /** The number input's label. */
        magnitudeLabel: string;
        /** The unit select's label; required when there is more than one unit. */
        unitLabel?: string;
        /** The units offered, each with its own limits. */
        units: Unit[];
        /** The number as typed. Bindable. */
        magnitude?: string;
        /** The unit chosen. Bindable. */
        unit?: string;
        /** Base name: {name}-magnitude and {name}-unit. */
        name?: string;
        form?: string;
        required?: boolean;
        disabled?: boolean;
        /** Base id; auto-generated if omitted. */
        id?: string;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "magnitudeLabel"
        | "unitLabel"
        | "units"
        | "magnitude"
        | "unit"
        | "name"
        | "form"
        | "required"
        | "disabled"
        | "id"
    > = $props();

    $effect(() => {
        warnMissingName(
            "QuantityInputDiv",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        );
        warnMissingProp(
            "QuantityInputDiv",
            "magnitudeLabel",
            magnitudeLabel,
            "the number needs a label.",
        );
        if (units.length > 1)
            warnMissingProp(
                "QuantityInputDiv",
                "unitLabel",
                unitLabel,
                "the unit choice needs a label.",
            );
    });

    const uid = $props.id();
    const baseId = $derived(id ?? `quantity-input-div-${uid}`);
    const chosen = $derived(units.find((u) => u.value === unit) ?? units[0]);

    const initial = untrack(() => ({ magnitude, unit: chosen?.value ?? unit }));
    const edits = resetEdits<"unit" | "magnitude">();

    // Keep the bound unit consistent with the visible limits and form data
    // when the available choices change. The number is never converted.
    $effect.pre(() => {
        const available = chosen?.value ?? "";
        if (available !== unit) unit = available;
    });
    let number: HTMLInputElement | undefined = $state();
    let select: HTMLSelectElement | undefined = $state();
    // Derived, so a render that leaves the form the same keeps the listener, and a reset still waiting in it (P99-T15).
    const owner = $derived(formOwner(number, form));
    $effect(() => {
        if (!owner) return;
        return edits.listen(owner, (changed) => {
            if (!changed.has("magnitude")) magnitude = initial.magnitude;
            if (!changed.has("unit"))
                unit =
                    units.find((option) => option.value === initial.unit)?.value ??
                    units[0]?.value ??
                    "";
            // The browser can change the controls even if the bindings are already at their defaults.
            if (number && !changed.has("magnitude")) number.value = magnitude;
            if (select && !changed.has("unit")) select.value = unit;
        });
    });
</script>

<!-- QuantityInputDiv.svelte -->
<div
    class={["quantity-input-div", className]}
    role="group"
    aria-label={label || undefined}
    {...restProps}
>
    <label for={`${baseId}-magnitude`}>{magnitudeLabel}</label>
    <input
        class="quantity-input-div-magnitude"
        id={`${baseId}-magnitude`}
        name={name ? `${name}-magnitude` : undefined}
        type="number"
        inputmode="decimal"
        min={chosen?.min}
        max={chosen?.max}
        step={chosen?.step}
        bind:this={number}
        {form}
        value={magnitude}
        oninput={(event) => {
            edits.record("magnitude");
            magnitude = event.currentTarget.value;
        }}
        aria-describedby={units.length === 1 ? `${baseId}-unit` : undefined}
        {required}
        {disabled}
    />
    {#if units.length > 1}
        <label for={`${baseId}-unit`}>{unitLabel}</label>
        <select
            class="quantity-input-div-unit"
            id={`${baseId}-unit`}
            name={name ? `${name}-unit` : undefined}
            bind:this={select}
            {form}
            value={`${chosen!.value}`}
            onchange={(event) => {
                edits.record("unit");
                unit = event.currentTarget.value;
            }}
            {required}
            {disabled}
        >
            {#each units as option (option.value)}
                <option value={`${option.value}`}>{option.label}</option>
            {/each}
        </select>
    {:else if units.length === 1}
        <span
            class="quantity-input-div-unit"
            id={`${baseId}-unit`}>{units[0].label}</span
        >
        {#if name}<input
                type="hidden"
                {form}
                name={`${name}-unit`}
                value={units[0].value}
                {disabled}
            />{/if}
    {/if}
</div>
