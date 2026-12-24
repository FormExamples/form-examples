<script lang="ts">
    // TimerButton component
    //
    // A button that counts down `duration` seconds and then activates itself; a click (or Enter or Space,
    // natively) activates it at once. It activates once only. The countdown is exposed as data-remaining-
    // seconds for the consumer's display, and aria-live={live} announces the consumer's text as it
    // changes.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name describing the action, rendered as aria-label.
    //   duration — number, required. Countdown length in seconds.
    //   disabled — boolean, default false. A disabled button neither counts down nor fires.
    //   onclick — () => void, optional. Called once, when the countdown ends or the button is pressed.
    //   children — Snippet, optional. The visible content, for example the remaining seconds.
    //   ...restProps — additional HTML attributes spread onto the root <button>.
    //
    // Syntax:
    //   <TimerButton label="…" duration={10} onclick={…}>…</TimerButton>
    //
    // Examples:
    //   <TimerButton label="Continue now" duration={10} onclick={next}>Continuing in 10 seconds</TimerButton>
    //
    // Keyboard:
    //   - Enter / Space: activates at once (native <button>)
    //   - Tab: moves focus onto the button
    //
    // Accessibility:
    //   - aria-label comes from `label`; keep it containing the visible text (WCAG 2.5.3)
    //   - aria-live={live} announces changes to the children; avoid updating them every second, which floods a screen reader
    //   - An automatic action should be cancellable or extendable (WCAG 2.2.1 Timing Adjustable)
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Recomputes from the deadline after a throttled background tab catches up
    //   - Fires once; data-remaining-seconds is the only visual output
    //
    // References:
    //   - WCAG 2.2.1 Timing Adjustable: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
    //   - MDN <button>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button

    import { buttonUnavailable, disabledActivation } from "../Button/disabled-activation";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import { startButtonTimer } from "./timer-fieldset";
    import { buttonCountdown, countdownSeconds } from "../button-countdown";
    import { untrack, type Snippet } from "svelte";
    let {
        class: className = "",
        live = "polite",
        atomic = undefined,
        label,
        duration,
        disabled = false,
        onclick = undefined,
        children = undefined,
        ...restProps
    }: {
        /** aria-live politeness: "polite" (default), or "assertive" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        /** Accessible label describing the action. */
        label: string;
        /** Countdown duration in seconds. */
        duration: number;
        disabled?: boolean;
        /** Called once, when the countdown ends or the button is pressed. */
        onclick?: () => void;
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["button"],
        "live" | "atomic" | "label" | "duration" | "disabled" | "onclick" | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "TimerButton",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    let remaining = $state(untrack(() => countdownSeconds(duration)));
    const countdown = buttonCountdown(
        (seconds) => {
            remaining = seconds;
        },
        () => onclick?.(),
    );

    // A parent can replace its entire props object for a new label or
    // callback. Only changes to the two primitive values restart the timer.
    let button: HTMLButtonElement;
    const seconds = $derived(duration);
    const inactive = $derived(buttonUnavailable(restProps, disabled));
    $effect(() => startButtonTimer(button, seconds, inactive, countdown.start));

    function handleClick(event: MouseEvent) {
        if (!event.defaultPrevented && !inactive && !button.matches(":disabled")) countdown.fire();
    }
</script>

<!-- TimerButton.svelte -->
<button
    bind:this={button}
    class={["timer-button", className]}
    aria-label={label}
    aria-live={live}
    aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
    data-remaining-seconds={remaining}
    {disabled}
    onclick={handleClick}
    {...restProps}
    type="button"
    {...inactive ? disabledActivation(restProps) : {}}
>
    {@render children?.()}
</button>
