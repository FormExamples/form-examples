<script lang="ts">
    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import type { SvelteHTMLElements } from "svelte/elements";
    // RedOrangeYellowGreenBlueRadioInput component
    //
    // A headless bare <input type="radio"> element for one choice of a five-level color status, carrying data-value for consumer CSS, without a wrapping label, designed
    // for custom radio group layouts where labels are provided separately or by a
    // parent component. It uses aria-label for accessible naming. Useful in custom
    // card selection interfaces, segmented controls, and layouts where the radio
    // button and its label need independent positioning or styling.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   name — string, optional. Radio group name for mutual exclusion.
    //   value — string, optional. The value representing this radio option.
    //   checked — boolean, default false. Whether the option is selected. Reset restores the initial choice.
    //   disabled — boolean, default false. Whether the radio button is disabled.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <RedOrangeYellowGreenBlueRadioInput label="Option A" name="choice" value="a" />
    //
    // Examples:
    //   <!-- Single radio input -->
    //   <RedOrangeYellowGreenBlueRadioInput label="Option A" name="choice" value="a" />
    //
    //   <!-- Radio group with pre-selected option -->
    //   <RedOrangeYellowGreenBlueRadioInput label="Small" name="size" value="small" checked />
    //   <RedOrangeYellowGreenBlueRadioInput label="Medium" name="size" value="medium" />
    //   <RedOrangeYellowGreenBlueRadioInput label="Large" name="size" value="large" />
    //
    // Keyboard:
    //   - Tab: moves focus to the selected radio in the group (or first if none selected)
    //   - Arrow Up / Arrow Left: moves selection to the previous radio in the group
    //   - Arrow Down / Arrow Right: moves selection to the next radio in the group
    //   - Space: selects the focused radio button if not already selected
    //
    // Accessibility:
    //   - aria-label provides an accessible name since no visible <label> is included
    //   - Native radio input provides built-in role="radio" semantics
    //
    // Internationalization:
    //   - The label prop is the only user-facing text; no hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Do not wrap in a <div> or <label> — renders a bare <input> element
    //   - Does not use $bindable() for checked; consumers use event handlers or bind directly
    //
    // References:
    //   - WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radiobutton/
    //   - MDN input type="radio": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio

    let {
        class: className = "",
        label,
        name = undefined,
        value = undefined,
        checked = false,
        disabled = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Radio group name. */
        name?: string;
        /** Value for this option. */
        value?: string;
        /** Whether checked. */
        checked?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["input"],
        "label" | "name" | "value" | "checked" | "disabled"
    > = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    const initialChecked = untrack(() => checked);
</script>

<!-- RedOrangeYellowGreenBlueRadioInput.svelte -->
<input
    class={["red-orange-yellow-green-blue-radio-input", className]}
    {name}
    {value}
    data-value={value}
    {checked}
    defaultChecked={initialChecked}
    {disabled}
    {...restProps}
    type="radio"
    aria-label={accessibleLabel}
/>
