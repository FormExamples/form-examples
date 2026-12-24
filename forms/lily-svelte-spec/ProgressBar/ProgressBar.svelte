<script lang="ts">
    import { resolveLabel } from "../Label/resolve-label";
    import { rangeValue } from "./range-value";
    import { warnMissingName } from "../dev-warning";
    import type { SvelteHTMLElements } from "svelte/elements";
    // ProgressBar component
    //
    // A horizontal progress indicator. Renders an empty <div role="progressbar"> with the `progress-bar`
    // hook; the bar's fill is drawn by the consumer's CSS from the ARIA values.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name, rendered as aria-label.
    //   value — number, required. The current value, rendered as aria-valuenow.
    //   min — number, default 0. Rendered as aria-valuemin.
    //   max — number, default 100. Rendered as aria-valuemax.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <ProgressBar label="…" value={40} />
    //
    // Examples:
    //   <ProgressBar label="Upload progress" value={40} max={100} />
    //
    // Keyboard:
    //   - None -- not interactive; any interactive children handle their own keys (a progress bar is not focusable)
    //
    // Accessibility:
    //   - role="progressbar" with aria-valuenow/min/max exposes the value; finite values pass through without clamping
    //   - For an unknown duration use the `loading` component; this one always reports a value
    //   - Consider the native <progress> (the `progress` component) when no styling hook on a div is needed
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - The bar has no children; draw the fill with CSS reading the aria attributes
    //
    // References:
    //   - WAI-ARIA progressbar role: https://www.w3.org/TR/wai-aria-1.2/#progressbar

    let {
        class: className = "",
        label,
        value,
        min = 0,
        max = 100,
        ...restProps
    }: {
        label: string;
        value: number;
        min?: number;
        max?: number;
    } & Omit<SvelteHTMLElements["div"], "label" | "value" | "min" | "max"> = $props();

    $effect(() =>
        warnMissingName(
            "ProgressBar",
            label?.trim(),
            restProps["aria-label"]?.trim(),
            restProps["aria-labelledby"]?.trim(),
        ),
    );
</script>

<!-- ProgressBar.svelte -->
<div
    class={["progress-bar", className]}
    role="progressbar"
    aria-valuenow={rangeValue(value)}
    aria-valuemin={rangeValue(min)}
    aria-valuemax={rangeValue(max)}
    {...restProps}
    aria-label={resolveLabel(label, restProps["aria-label"])}
></div>
