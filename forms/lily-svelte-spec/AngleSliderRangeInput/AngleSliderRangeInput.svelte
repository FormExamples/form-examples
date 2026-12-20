<script lang="ts">
    // AngleSliderRangeInput component
    //
    // A headless slider for selecting an angle value (0–360 degrees). Built on
    // the native <input type="range"> with full ARIA slider semantics. Useful
    // for rotation controls, compass direction pickers, hue angle selectors,
    // or any circular/angular value input.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   value           — number, default 0, bindable. Current angle in degrees.
    //   min             — number, default 0. Minimum angle.
    //   max             — number, default 360. Maximum angle.
    //   step            — number, default 1. Step increment.
    //   label           — string, required. Accessible label for the slider.
    //   disabled        — boolean, default false. Whether the slider is disabled.
    //   name            — string, optional. Form field name for submission.
    //   id              — string, optional. Element ID.
    //   valueTextSuffix — string, default "°". Suffix for aria-valuetext
    //                     (e.g., "°" makes "90°" for screen readers).
    //   ...restProps    — additional HTML attributes spread onto <input>.
    //
    // Syntax:
    //   <AngleSliderRangeInput label="Rotation" bind:value={angle} />
    //
    // Examples:
    //   <!-- Basic angle slider -->
    //   <AngleSliderRangeInput label="Rotation" bind:value={angle} />
    //
    //   <!-- Stepped compass direction -->
    //   <AngleSliderRangeInput label="Direction" value={90} step={15} />
    //
    //   <!-- Custom range with suffix -->
    //   <AngleSliderRangeInput label="Hue" min={0} max={360}
    //     valueTextSuffix=" degrees" bind:value={hue} />
    //
    //   <!-- Disabled slider -->
    //   <AngleSliderRangeInput label="Locked angle" value={45} disabled />
    //
    // Keyboard:
    //   - Arrow Right / Arrow Up: Increase value by step
    //   - Arrow Left / Arrow Down: Decrease value by step
    //   - Home: Set to min value
    //   - End: Set to max value
    //   (All provided by native <input type="range"> behavior.)
    //
    // Accessibility:
    //   - Implicit slider role from <input type="range">
    //   - aria-label provides accessible name
    //   - aria-valuemin, aria-valuemax, aria-valuenow for range semantics
    //   - aria-valuetext provides human-readable value (e.g., "90°")
    //
    // Internationalization:
    //   - Label text comes through the label prop
    //   - Value text suffix (e.g., "°" or " degrees") via valueTextSuffix prop
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Use native <input type="range">, not custom slider markup
    //   - The value prop must use $bindable() for two-way binding
    //   - aria-valuetext is derived from value + valueTextSuffix
    //
    // References:
    //   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/

    import { nativeRangeValue, rangeValue } from "../RangeInput/range-value";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        value = $bindable(0),
        min = 0,
        max = 360,
        step = 1,
        label,
        disabled = false,
        name = undefined,
        id = undefined,
        valueTextSuffix = "°",
        ...restProps
    }: {
        /** Current angle in degrees */
        value?: number;
        /** Minimum angle */
        min?: number;
        /** Maximum angle */
        max?: number;
        /** Step increment */
        step?: number;
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Whether the slider is disabled */
        disabled?: boolean;
        /** Form field name */
        name?: string;
        /** Element ID */
        id?: string;
        /** Suffix for the value text (default: "°") */
        valueTextSuffix?: string;
    } & Omit<
        SvelteHTMLElements["input"],
        "value" | "min" | "max" | "step" | "label" | "disabled" | "name" | "id" | "valueTextSuffix"
    > = $props();

    const initialValue = untrack(() => value);

    // A <label for> or a wrapping <label> names it too: element.labels finds both (tasks.md P85-T24).
    let element: HTMLInputElement | undefined = $state();

    $effect(() => {
        if (!element) return;
        void step;
        const current = nativeRangeValue(element, value, min, max);
        if (current !== value) value = current;
    });

    $effect(() =>
        warnMissingName(
            "AngleSliderRangeInput",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
            element?.labels?.length,
        ),
    );

    // Formatted value text for screen readers (e.g., "90°")
    const position = $derived(rangeValue(value, min, max));
    const valueText = $derived(`${position}${valueTextSuffix}`);
</script>

<!-- AngleSliderRangeInput.svelte -->
<input
    class={["angle-slider-range-input", className]}
    bind:this={element}
    type="range"
    bind:value
    {min}
    {max}
    {step}
    {disabled}
    {name}
    {id}
    aria-label={label || undefined}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={position}
    aria-valuetext={valueText}
    defaultValue={initialValue}
    {...restProps}
    {@attach inputReset(restProps.form, (field) => (value = field.valueAsNumber))}
/>
