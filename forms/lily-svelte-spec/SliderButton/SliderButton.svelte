<script lang="ts">
    // SliderButton component
    //
    // A slide-to-confirm control: a <button role="slider"> whose aria-valuenow is the position, 0 to 100.
    // Drag from the first tenth of the button and release in the last tenth to confirm.
    // The consumer draws the track and thumb from aria-valuenow. An incomplete or
    // cancelled drag returns to zero without calling onconfirm.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name describing the confirmation action, rendered as aria-label.
    //   step — number, default 10. How far one arrow press moves the slider, in percent.
    //   disabled — boolean, default false. Disabling the slider cancels any gesture.
    //   onconfirm — () => void, optional. Called on a completed drag or keyboard confirmation.
    //   children — Snippet, optional. The visible content (thumb, text).
    //   ...restProps — additional HTML attributes spread onto the root <button>.
    //
    // Syntax:
    //   <SliderButton label="…" onconfirm={…}>…</SliderButton>
    //
    // Examples:
    //   <SliderButton label="Slide to confirm payment" onconfirm={pay}>Slide to pay</SliderButton>
    //
    // Keyboard:
    //   - ArrowUp or ArrowRight: moves forward by `step`
    //   - ArrowDown or ArrowLeft: moves back by `step`, not below 0
    //   - Home or Escape: returns to 0
    //   - End, Enter or Space: complete it at once (the keyboard fallback for the drag)
    //
    // Accessibility:
    //   - role="slider" with aria-valuenow, aria-valuemin 0 and aria-valuemax 100
    //   - Offer a separate non-drag action for people who cannot drag or use keys.
    //   - A pointer can reach 100 and move back before release to cancel.
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - The position is internal state; the component draws nothing
    //
    // References:
    //   - WAI-ARIA slider pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
    //   - WCAG 2.5.1 Pointer Gestures: https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import { onDestroy, type Snippet } from "svelte";
    import { createSlideConfirmation } from "./slide-confirmation";
    let {
        class: className = "",
        label,
        step = 10,
        disabled = false,
        onconfirm = undefined,
        children = undefined,
        ...restProps
    }: {
        /** Accessible label describing the confirmation action. */
        label: string;
        /** How far one arrow press moves the slider, in percent. */
        step?: number;
        disabled?: boolean;
        /** Called on a completed drag or keyboard confirmation. */
        onconfirm?: () => void;
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["button"],
        "label" | "step" | "disabled" | "onconfirm" | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "SliderButton",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    const unavailable = $derived(
        disabled || restProps["aria-disabled"] === true || restProps["aria-disabled"] === "true",
    );
    let position = $state(0);
    const slide = createSlideConfirmation((percent) => (position = percent));
    onDestroy(slide.releaseCapture);
    $effect(() => {
        if (unavailable) slide.reset();
    });
</script>

<!-- SliderButton.svelte -->
<button
    class={["slider-button", className]}
    aria-label={label}
    {disabled}
    {...restProps}
    type="button"
    role="slider"
    aria-valuenow={position}
    aria-valuemin={0}
    aria-valuemax={100}
    onkeydown={(event) => {
        restProps.onkeydown?.(event);
        if (event.isComposing || event.keyCode === 229) return;
        if (slide.keyDown(event, step)) onconfirm?.();
    }}
    onpointerdown={(event) => {
        restProps.onpointerdown?.(event);
        slide.begin(event);
    }}
    onpointermove={(event) => {
        restProps.onpointermove?.(event);
        slide.move(event);
    }}
    onpointerup={(event) => {
        restProps.onpointerup?.(event);
        if (slide.release(event)) onconfirm?.();
    }}
    onpointercancel={(event) => {
        slide.cancel(event.pointerId);
        restProps.onpointercancel?.(event);
    }}
    onlostpointercapture={(event) => {
        slide.cancel(event.pointerId);
        restProps.onlostpointercapture?.(event);
    }}
    onblur={(event) => {
        slide.reset();
        restProps.onblur?.(event);
    }}
>
    {@render children?.()}
</button>
