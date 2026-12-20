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
    import type { Snippet } from "svelte";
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

    let position = $state(0);
    let drag: { button: HTMLButtonElement; id: number; rtl: boolean } | undefined;

    type Pointer = PointerEvent & { currentTarget: HTMLButtonElement };

    function isRtl(button: HTMLButtonElement) {
        return button.ownerDocument.defaultView?.getComputedStyle(button).direction === "rtl";
    }

    // Leave room for the thumb at each end. Clamp only the preview, so a
    // release outside the track can still abandon the gesture.
    function progress(event: Pointer, rtl: boolean) {
        const { left, width, top, height } = event.currentTarget.getBoundingClientRect();
        if (width <= 0 || height <= 0) return;
        const x = (event.clientX - left) / width;
        const y = (event.clientY - top) / height;
        if (x < 0 || x > 1 || y < 0 || y > 1) return;
        const fraction = rtl ? 1 - x : x;
        const inset = 0.1;
        if (fraction <= inset) return 0;
        if (fraction >= 1 - inset) return 100;
        const percent = ((fraction - inset) / (1 - 2 * inset)) * 100;
        return Math.max(1, Math.min(99, Math.round(percent)));
    }

    function reset() {
        const active = drag;
        drag = undefined;
        position = 0;
        if (active?.button.hasPointerCapture?.(active.id)) {
            active.button.releasePointerCapture(active.id);
        }
    }

    $effect(() => {
        if (disabled) reset();
    });

    function begin(event: Pointer) {
        restProps.onpointerdown?.(event);
        const button = event.currentTarget;
        if (
            event.defaultPrevented ||
            drag ||
            !event.isPrimary ||
            event.button !== 0 ||
            disabled ||
            button.matches(":disabled")
        )
            return;
        const rtl = isRtl(button);
        if (progress(event, rtl) !== 0) return;
        // A consumer may have removed the button or ended the pointer.
        if (!button.isConnected) return;
        try {
            button.setPointerCapture?.(event.pointerId);
        } catch (error) {
            if (error instanceof DOMException && error.name === "NotFoundError") return;
            throw error;
        }
        drag = { button, id: event.pointerId, rtl };
        position = 0;
    }

    function slide(event: Pointer) {
        restProps.onpointermove?.(event);
        if (!drag || drag.id !== event.pointerId) return;
        if (event.defaultPrevented || disabled || event.currentTarget.matches(":disabled")) {
            reset();
            return;
        }
        position = progress(event, drag.rtl) ?? 0;
    }

    function release(event: Pointer) {
        restProps.onpointerup?.(event);
        if (!drag || drag.id !== event.pointerId) return;
        const complete = progress(event, drag.rtl) === 100;
        reset();
        if (
            complete &&
            !event.defaultPrevented &&
            !disabled &&
            !event.currentTarget.matches(":disabled")
        ) {
            onconfirm?.();
        }
    }

    function keydown(event: KeyboardEvent & { currentTarget: HTMLButtonElement }) {
        restProps.onkeydown?.(event);
        if (
            disabled ||
            event.currentTarget.matches(":disabled") ||
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        )
            return;
        if (event.key === "Escape" && (drag || position)) {
            event.preventDefault();
            reset();
            return;
        }
        if (drag) return;
        let key = event.key;
        if ((key === "ArrowLeft" || key === "ArrowRight") && isRtl(event.currentTarget)) {
            key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
        }
        const increment = Number.isFinite(step) && step > 0 ? step : 10;
        let next: number;
        switch (key) {
            case "ArrowRight":
            case "ArrowUp":
                next = position + increment;
                break;
            case "ArrowLeft":
            case "ArrowDown":
                next = Math.max(0, position - increment);
                break;
            case "Home":
                next = 0;
                break;
            case "End":
            case "Enter":
            case " ":
                next = 100;
                break;
            default:
                return;
        }
        event.preventDefault();
        // A deliberate press is needed for each step of a confirmation.
        if (event.repeat) return;
        if (next >= 100) {
            reset();
            onconfirm?.();
        } else {
            position = next;
        }
    }
</script>

<!-- SliderButton.svelte -->
<button
    type="button"
    role="slider"
    class={["slider-button", className]}
    aria-label={label}
    aria-valuenow={position}
    aria-valuemin={0}
    aria-valuemax={100}
    {disabled}
    {...restProps}
    onkeydown={keydown}
    onpointerdown={begin}
    onpointermove={slide}
    onpointerup={release}
    onpointercancel={(event) => {
        if (drag?.id === event.pointerId) reset();
        restProps.onpointercancel?.(event);
    }}
    onlostpointercapture={(event) => {
        if (drag?.id === event.pointerId) reset();
        restProps.onlostpointercapture?.(event);
    }}
    onblur={(event) => {
        reset();
        restProps.onblur?.(event);
    }}
>
    {@render children?.()}
</button>
