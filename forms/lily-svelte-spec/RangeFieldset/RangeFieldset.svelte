<script lang="ts">
    // RangeFieldset component
    //
    // A headless two-thumb range: a <fieldset> with a visible <legend> and two native
    // <input type="range">, one for the minimum and one for the maximum of a span of
    // values, such as a price band or an age range. Both inputs share one scale (min to
    // max), so the consumer's CSS can lay them over one track; the thumbs cannot cross,
    // because a thumb moved past the other stops where the other is. Each input is its
    // own form field, and a form reset puts both back. The WAI-ARIA multi-thumb slider
    // pattern, on native inputs (tasks.md P34-T1, spec/lessons/retool).
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   legend — string, required. The visible name of the whole range.
    //   minimumLabel — string, required. Accessible name of the lower thumb.
    //   maximumLabel — string, required. Accessible name of the upper thumb.
    //   minimum — number, default min. The lower value; bindable.
    //   maximum — number, default max. The upper value; bindable.
    //   min — number, default 0. The lowest value either thumb can take.
    //   max — number, default 100. The highest value either thumb can take.
    //   step — number, default 1. The increment of both thumbs.
    //   minimumName — string, optional. Form field name of the lower value.
    //   maximumName — string, optional. Form field name of the upper value.
    //   disabled — boolean, default false. Disables both thumbs.
    //   onchange — (minimum: number, maximum: number) => void, optional. Called when either value changes.
    //   ...restProps — additional HTML attributes spread onto the <fieldset>.
    //
    // Syntax:
    //   <RangeFieldset legend="Price" minimumLabel="Lowest price" maximumLabel="Highest price" bind:minimum bind:maximum />
    //
    // Keyboard:
    //   - Tab: move from the lower thumb to the upper thumb
    //   - Left Arrow / Down Arrow, Right Arrow / Up Arrow: one step (native)
    //   - Home / End: the thumb's lowest or highest value; a thumb stops at the other thumb
    //   - Page Up / Page Down: a larger step (native)
    //
    // Accessibility:
    //   - <fieldset> and <legend> name the group; aria-label names each thumb
    //   - Native range inputs give the slider role and announce their values
    //
    // Internationalization:
    //   - legend, minimumLabel and maximumLabel carry all text; no hardcoded strings
    //
    // References:
    //   - WAI-ARIA Multi-Thumb Slider: https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
    //   - MDN input type="range": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range

    import type { SvelteHTMLElements } from "svelte/elements";
    import { resetEdits } from "../Form/isolated-reset";
    import { formOwner } from "../after-form-reset";
    import { rangeLimits, rangePair, nativeRangePair } from "../RangeInput/range-value";
    import { untrack } from "svelte";
    import { warnMissingName, warnMissingProp } from "../dev-warning";

    let {
        class: className = "",
        legend,
        minimumLabel,
        maximumLabel,
        min = 0,
        max = 100,
        minimum = $bindable(min),
        maximum = $bindable(max),
        step = 1,
        minimumName = undefined,
        maximumName = undefined,
        disabled = false,
        onchange = undefined,
        ...restProps
    }: {
        /** Visible name of the whole range. */
        legend: string;
        /** Accessible name of the lower thumb. */
        minimumLabel: string;
        /** Accessible name of the upper thumb. */
        maximumLabel: string;
        /** Lowest value either thumb can take. */
        min?: number;
        /** Highest value either thumb can take. */
        max?: number;
        /** Lower value. Bindable. */
        minimum?: number;
        /** Upper value. Bindable. */
        maximum?: number;
        /** Increment of both thumbs. */
        step?: number;
        /** Form field name of the lower value. */
        minimumName?: string;
        /** Form field name of the upper value. */
        maximumName?: string;
        /** Disables both thumbs. */
        disabled?: boolean;
        /** Called when either value changes. */
        onchange?: (minimum: number, maximum: number) => void;
    } & Omit<
        SvelteHTMLElements["fieldset"],
        | "legend"
        | "minimumLabel"
        | "maximumLabel"
        | "min"
        | "max"
        | "minimum"
        | "maximum"
        | "step"
        | "minimumName"
        | "maximumName"
        | "disabled"
        | "onchange"
    > = $props();

    const limits = $derived(rangeLimits(min, max));

    // The values a form reset returns to.
    const { low: initialMinimum, high: initialMaximum } = untrack(() =>
        rangePair(minimum, maximum, limits),
    );

    let lower: HTMLInputElement | undefined = $state();
    let upper: HTMLInputElement | undefined = $state();

    $effect(() => {
        warnMissingProp(
            "RangeFieldset",
            "legend",
            legend,
            "The group of thumbs has no visible name.",
        );
        warnMissingName("RangeFieldset minimum", minimumLabel);
        warnMissingName("RangeFieldset maximum", maximumLabel);
    });

    // Programmatic changes and new limits can move the thumbs without input events.
    $effect(() => {
        void step;
        const { low, high } = nativeRangePair(lower!, upper!, minimum, maximum, limits);
        if (minimum !== low) minimum = low;
        if (maximum !== high) maximum = high;
    });

    const edits = resetEdits<"lower" | "upper">();

    // Native reset updates both inputs before our deferred callback. Read
    // both values together so a move in that interval uses the restored pair.
    function readThumbs() {
        const low = lower!.valueAsNumber;
        const high = upper!.valueAsNumber;
        if (minimum === low && maximum === high) return;
        minimum = low;
        maximum = high;
        onchange?.(low, high);
    }

    function moveLower(event: Event) {
        const input = event.currentTarget as HTMLInputElement;
        if (input.matches(":disabled")) return;
        const value = Math.min(input.valueAsNumber, upper!.valueAsNumber);
        input.value = String(value);
        edits.record("lower");
        readThumbs();
    }

    function moveUpper(event: Event) {
        const input = event.currentTarget as HTMLInputElement;
        if (input.matches(":disabled")) return;
        const value = Math.max(input.valueAsNumber, lower!.valueAsNumber);
        input.value = String(value);
        edits.record("upper");
        readThumbs();
    }

    // A fieldset's form attribute doesn't associate its descendants. Follow the
    // lower input's native owner after both thumbs have received the new id.
    // Derived, so a render that leaves the form the same keeps the listener, and a reset still waiting in it (P99-T15).
    const owner = $derived(formOwner(lower, restProps.form ?? undefined));
    $effect(() => {
        if (!owner) return;
        return edits.listen(owner, (changed) => {
            if (!changed.has("lower")) minimum = initialMinimum;
            if (!changed.has("upper")) maximum = initialMaximum;
        });
    });
</script>

<!-- RangeFieldset.svelte -->
<fieldset
    class={["range-fieldset", className]}
    {disabled}
    {...restProps}
>
    <legend class="range-fieldset-legend">{legend}</legend>
    <input
        bind:this={lower}
        class="range-fieldset-minimum"
        type="range"
        form={restProps.form}
        aria-label={minimumLabel}
        name={minimumName}
        min={limits.min}
        max={limits.max}
        {step}
        value={Math.min(minimum, maximum)}
        defaultValue={initialMinimum}
        oninput={moveLower}
    />
    <input
        bind:this={upper}
        class="range-fieldset-maximum"
        type="range"
        form={restProps.form}
        aria-label={maximumLabel}
        name={maximumName}
        min={limits.min}
        max={limits.max}
        {step}
        value={maximum}
        defaultValue={initialMaximum}
        oninput={moveUpper}
    />
</fieldset>
