<script lang="ts">
    // HorizontalScroller component
    //
    // A horizontally scrollable region that is keyboard-operable. Renders a <div role="region"
    // tabindex="0"> with the `horizontal-scroller` hook and scrolls it with the arrow keys; pointer and
    // touch scrolling stay native overflow behaviour.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name. Rendered as aria-label.
    //   step — number, default 100. Pixels moved by one ArrowLeft or ArrowRight press.
    //   children — Snippet, required. The content.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <HorizontalScroller label="…" step={100}>…</HorizontalScroller>
    //
    // Examples:
    //   <HorizontalScroller label="Quarterly figures"><table>…</table></HorizontalScroller>
    //
    // Keyboard:
    //   - ArrowRight: scrolls right by `step`
    //   - ArrowLeft: scrolls left by `step`
    //   - Home: scrolls to the start
    //   - End: scrolls to the end
    //   - Keyboard scrolling is immediate when the system or page requests reduced motion
    //
    // Accessibility:
    //   - role="region" with aria-label makes it a named landmark
    //   - tabindex="0" makes the scrollable region keyboard-focusable (axe scrollable-region-focusable); the Svelte a11y warning is deliberately ignored
    //   - Left and right keys are physical, not logical: in right-to-left layouts ArrowRight still scrolls right
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Overflow, widths and scroll snapping are the consumer's CSS
    //
    // References:
    //   - axe scrollable-region-focusable: https://dequeuniversity.com/rules/axe/4.10/scrollable-region-focusable
    //   - WCAG 1.4.10 Reflow: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html

    import { scrollHorizontal } from "../horizontal-scroll";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label,
        step = 100,
        children,
        ...restProps
    }: {
        label: string;
        step?: number;
        children: Snippet;
    } & Omit<SvelteHTMLElements["div"], "label" | "step" | "children"> = $props();

    $effect(() =>
        warnMissingName(
            "HorizontalScroller",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    function onkeydown(event: KeyboardEvent & { currentTarget: HTMLDivElement }) {
        restProps.onkeydown?.(event);
        scrollHorizontal(event.currentTarget, event, step);
    }
</script>

<!-- HorizontalScroller.svelte -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex (a scrollable region must be keyboard-focusable (axe scrollable-region-focusable)) -->
<div
    class={["horizontal-scroller", className]}
    role="region"
    aria-label={label}
    tabindex="0"
    {...restProps}
    {onkeydown}
>
    {@render children?.()}
</div>
