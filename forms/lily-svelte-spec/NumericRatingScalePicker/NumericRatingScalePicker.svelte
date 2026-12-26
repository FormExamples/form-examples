<script lang="ts">
    // NumericRatingScalePicker component
    //
    // A headless 0 to 10 rating, such as a numeric pain rating scale (spec/healthcare-ui item 12, P27-T12): a <fieldset>
    // whose <legend> names the question, one radio per whole number from min to max, and the consumer's words for each end
    // ("No pain", "Worst pain imaginable"), linked to the end radios with aria-describedby. Lily ships no anchor words and
    // no scale: a validated instrument's wording is the consumer's, and Lily is not one.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. The question, rendered as the <legend>.
    //   min — number, default 0. The lowest value.
    //   max — number, default 10. The highest value.
    //   minLabel — string, optional. The words for the lowest value; shown and linked to its radio.
    //   maxLabel — string, optional. The words for the highest value; shown and linked to its radio.
    //   value — string, bindable, default "". The chosen value.
    //   name — string, default "rating". The radios' form name.
    //   required — boolean, default false. Marks the first radio required, so the form needs an answer.
    //   ...restProps — additional HTML attributes spread onto the <fieldset>.
    //
    // Keyboard:
    //   - Tab moves into the group, to the chosen radio or the first; the arrow keys move and choose (native radios).
    //
    // Accessibility:
    //   - Native radios in a fieldset named by its legend; each radio is named by its number, and the end radios are
    //     described by the anchor words.
    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack } from "svelte";
    import { afterFormReset, formOwner } from "../after-form-reset";
    import { ratingDescription } from "../rating-scale";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label,
        min = 0,
        max = 10,
        minLabel,
        maxLabel,
        value = $bindable(""),
        name = "rating",
        required = false,
        ...restProps
    }: {
        label: string;
        min?: number;
        max?: number;
        minLabel?: string;
        maxLabel?: string;
        value?: string;
        name?: string;
        required?: boolean;
    } & Omit<
        SvelteHTMLElements["fieldset"],
        "label" | "min" | "max" | "minLabel" | "maxLabel" | "value" | "name" | "required"
    > = $props();

    $effect(() => warnMissingName("NumericRatingScalePicker", label, restProps["aria-labelledby"]));

    const id = $props.id();
    const steps = $derived(Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => min + i));

    // Form reset restores the first value, as the other pickers do.
    let root: HTMLFieldSetElement | undefined = $state();
    let stopReset: ReturnType<typeof afterFormReset> | undefined;
    const initialValue = untrack(() => value);
    // Derived, so a render that leaves the form the same keeps the listener, and a reset still waiting in it (P99-T15).
    const owner = $derived(formOwner(root, restProps.form ?? undefined));
    $effect(() => {
        if (!owner) return;
        stopReset = afterFormReset(owner, () => (value = initialValue));
        return stopReset;
    });

    // Write the native default once. Reassigning defaultChecked after a
    // reset can clear a newly selected radio earlier in document order.
    function setInitialSelection(radio: HTMLInputElement) {
        if (radio.value === initialValue) {
            radio.checked = radio.value === value;
            radio.defaultChecked = true;
        }
    }

    function choose(step: number) {
        stopReset?.takeReset();
        value = String(step);
    }
</script>

<!-- NumericRatingScalePicker.svelte -->
<fieldset
    bind:this={root}
    class={["numeric-rating-scale-picker", className]}
    {...restProps}
>
    <legend class="numeric-rating-scale-picker-legend">{label}</legend>
    {#if minLabel}<span
            class="numeric-rating-scale-picker-min-label"
            id={`${id}-min`}>{minLabel}</span
        >{/if}
    <span class="numeric-rating-scale-picker-options">
        {#each steps as step, i (step)}
            <label class="numeric-rating-scale-picker-option">
                <input
                    type="radio"
                    {name}
                    value={String(step)}
                    form={restProps.form}
                    use:setInitialSelection
                    checked={value === String(step)}
                    required={required && i === 0}
                    aria-describedby={ratingDescription(
                        id,
                        i === 0,
                        i === steps.length - 1,
                        minLabel,
                        maxLabel,
                    )}
                    onchange={() => choose(step)}
                />{` ${step}`}</label
            >
        {/each}
    </span>
    {#if maxLabel}<span
            class="numeric-rating-scale-picker-max-label"
            id={`${id}-max`}>{maxLabel}</span
        >{/if}
</fieldset>
