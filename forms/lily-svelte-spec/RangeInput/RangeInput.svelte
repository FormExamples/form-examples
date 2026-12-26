<script lang="ts">
    // RangeInput component
    //
    // A headless slider control using the native <input type="range"> element for
    // selecting a numeric value within a defined range. It renders a draggable track
    // and handle with configurable minimum, maximum, and step values, and provides a
    // bindable value prop for two-way data binding. Commonly used for volume controls,
    // brightness settings, price filters, and continuous numeric spectrum selections.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   value — number, default 50. Current numeric value; bindable with bind:value.
    //   min — number, default 0. Minimum allowed value.
    //   max — number, default 100. Maximum allowed value.
    //   step — number, default 1. Increment between selectable values.
    //   disabled — boolean, default false. Whether the input is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <RangeInput label="Volume" bind:value />
    //
    // Examples:
    //   <!-- Volume slider -->
    //   <RangeInput label="Volume" bind:value min={0} max={100} />
    //
    //   <!-- Price range with step -->
    //   <RangeInput label="Price range" bind:value={price} min={10} max={500} step={10} />
    //
    // Keyboard:
    //   - Left Arrow / Down Arrow: decrease value by one step
    //   - Right Arrow / Up Arrow: increase value by one step
    //   - Home: set to minimum value
    //   - End: set to maximum value
    //   - Page Down: decrease by a larger step (browser-defined)
    //   - Page Up: increase by a larger step (browser-defined)
    //
    // Accessibility:
    //   - aria-label provides the accessible name since no visible <label> is associated
    //   - Native <input type="range"> provides implicit slider role and value announcements
    //
    // Internationalization:
    //   - The label prop is the only user-facing text; no hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Default value is 50, centered in the default 0-100 range
    //   - Do not wrap in a <div> — renders a bare <input> element
    //   - Keyboard interactions are provided natively by <input type="range">
    //
    // References:
    //   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
    //   - MDN input type="range": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range

    import { resolveLabel } from "../Label/resolve-label";
    import { rangeLimits, rangeValue, nativeRangeValue } from "./range-value";
    import { untrack } from "svelte";
    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label,
        value = $bindable(50),
        min = 0,
        max = 100,
        step = 1,
        disabled = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Current value. Bindable. */
        value?: number;
        /** Minimum value. */
        min?: number;
        /** Maximum value. */
        max?: number;
        /** Step increment. */
        step?: number;
        /** Whether disabled. */
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["input"],
        "label" | "value" | "min" | "max" | "step" | "disabled"
    > = $props();

    const limits = $derived(rangeLimits(min, max));

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    // Svelte delivers defaultValue on a deferred reset. Read the live range
    // in the binding setter so an intervening edit or native clamp wins.
    const position = () => rangeValue(value, limits.min, limits.max);
    const initialValue = untrack(position);

    // A <label for> or a wrapping <label> names it too: element.labels finds both (tasks.md P85-T24).
    let element: HTMLInputElement | undefined = $state();

    $effect(() => {
        void step;
        const current = nativeRangeValue(element!, value, limits.min, limits.max);
        if (current !== value) value = current;
    });

    $effect(() =>
        warnMissingName(
            "RangeInput",
            accessibleLabel,
            restProps["aria-labelledby"]?.trim(),
            element?.labels?.length,
        ),
    );
</script>

<!-- RangeInput.svelte -->
<input
    class={["range-input", className]}
    bind:this={element}
    bind:value={
        position,
        (next) => {
            const current = element?.valueAsNumber ?? next;
            if (current !== value) value = current;
        }
    }
    min={limits.min}
    max={limits.max}
    {step}
    {disabled}
    defaultValue={initialValue}
    {...restProps}
    oninputcapture={(event) => {
        // Restore a queued disabled edit before bind:value reads it. A native
        // reset has no input event and still resets a disabled range.
        const field = event.currentTarget;
        if (field.matches(":disabled")) field.value = String(position());
        restProps.oninputcapture?.(event);
    }}
    type="range"
    aria-label={accessibleLabel}
    {@attach inputReset(restProps.form, (field) => (value = field.valueAsNumber))}
/>
