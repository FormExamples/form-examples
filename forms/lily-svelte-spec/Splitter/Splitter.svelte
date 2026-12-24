<script lang="ts">
    // Splitter component
    //
    // A headless draggable separator between resizable panels that uses the ARIA
    // separator role with keyboard focus and value tracking. Renders a <div> with
    // orientation, value range, and accessible labeling. Used between adjacent panels
    // to provide a visual and interactive handle for resizing.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible label for the splitter via aria-label.
    //   orientation — "horizontal" | "vertical", default "vertical". The split direction.
    //   step — number, default 1. How far one arrow press moves it; Shift moves ten.
    //   onCommit — (value) => void, optional. The settled value: once per key press that moves it, and once at the end
    //     of a pointer drag (pointerup, pointercancel or lost capture). The place to save the layout (tasks.md P85-T9).
    //   ...restProps — additional HTML attributes spread onto the <div>.
    //
    // Syntax:
    //   <Splitter label="Resize panels" orientation="vertical" />
    //
    // Examples:
    //   <!-- Horizontal splitter between top and bottom panels -->
    //   <Splitter label="Resize editor and preview" orientation="horizontal" />
    //
    //   <!-- Vertical splitter with custom aria-valuenow -->
    //   <Splitter label="Resize sidebar" orientation="vertical" aria-valuenow={splitPos} />
    //
    // Keyboard:
    //   - Tab: moves focus to the splitter
    //   - Arrow keys along the resize axis move one step, or ten with Shift
    //   - Home and End move to the bounds
    //   - Enter collapses and restores the panel
    //
    // Accessibility:
    //   - role="separator" identifies the element as a separator between regions
    //   - aria-label provides an accessible name describing the splitter's purpose
    //   - aria-orientation indicates horizontal or vertical direction
    //   - aria-valuenow/aria-valuemin/aria-valuemax report the split position
    //   - tabindex="0" makes the splitter keyboard-focusable
    //
    // Internationalization:
    //   - The label prop externalizes the accessible label string
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - The controller updates aria-valuenow and --splitter-position together
    //   - Use onCommit to save the position after a drag or key press
    //   - No children — renders as an empty focusable div
    //
    // References:
    //   - WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
    //   - WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator

    import type { SvelteHTMLElements } from "svelte/elements";
    import { on } from "svelte/events";
    import { warnMissingName } from "../dev-warning";
    import { attachSplitter, splitterPosition, splitterValue } from "../widget-keys";

    let {
        class: className = "",
        label,
        orientation = "vertical",
        value = $bindable(50),
        min = 0,
        max = 100,
        step = 1,
        onkeydown,
        onpointerdown,
        onChange = undefined,
        onCommit = undefined,
        unitSize = undefined,
        ...restProps
    }: {
        /** Accessible label. */
        label: string;
        /** Orientation of the split. */
        orientation?: "horizontal" | "vertical";
        /** Position. Bindable. */
        value?: number;
        /** Smallest position. */
        min?: number;
        /** Largest position. */
        max?: number;
        /** How far one arrow press moves it; Shift moves ten. */
        step?: number;
        /** Called with each new position. */
        onChange?: (value: number) => void;
        /** Called with the settled position: once per moving key press, once at the end of a drag. */
        onCommit?: (value: number) => void;
        /**
         * Pixels per unit: with it a drag is relative to where it was pressed, so a press inside the hit area does not
         * jump, and with 1 the value is in CSS pixels (a 208 to 400 px sidebar). Without it the value is the pointer's
         * place across the parent, as a percentage (tasks.md P85-T9).
         */
        unitSize?: number;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "orientation"
        | "value"
        | "min"
        | "max"
        | "step"
        | "onChange"
        | "onCommit"
        | "unitSize"
    > = $props();

    $effect(() =>
        warnMissingName("Splitter", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );

    const position = $derived(splitterValue(value, min, max));
    // Reading step and unitSize through a parent's reactive object can
    // invalidate the effect on a label change. Keep an active drag attached
    // unless the actual movement settings change.
    const arrowStep = $derived(step);
    const pixelsPerUnit = $derived(unitSize);
    let separator = $state<HTMLDivElement>();
    const disabled = $derived(
        restProps["aria-disabled"] === true || restProps["aria-disabled"] === "true",
    );

    // Native listeners must see cancellation before the splitter controller.
    // A custom divider can also be wired by its enclosing SplitView.
    $effect(() => {
        const key = on(separator!, "keydown", (event) => {
            if (
                disabled &&
                !event.altKey &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.isComposing &&
                event.keyCode !== 229
            ) {
                const arrows =
                    orientation === "vertical"
                        ? ["ArrowLeft", "ArrowRight"]
                        : ["ArrowUp", "ArrowDown"];
                if (arrows.includes(event.key) || ["Home", "End", "Enter"].includes(event.key)) {
                    event.preventDefault();
                    return;
                }
            }
            onkeydown?.(event);
        });
        const press = on(separator!, "pointerdown", (event) => {
            if (disabled && event.button === 0) event.preventDefault();
            else onpointerdown?.(event);
        });
        return () => {
            key();
            press();
        };
    });

    // A value set from outside (bind:value, a saved width) moves the separator too (the Roadmaps audit, 2026-12-16).
    $effect(() => {
        separator?.style.setProperty("--splitter-position", splitterPosition(position, unitSize));
    });

    $effect(() => {
        if (!separator || disabled) return;
        return attachSplitter(separator, {
            step: arrowStep,
            unitSize: pixelsPerUnit,
            onChange(next) {
                value = next;
                onChange?.(next);
            },
            onCommit: (next) => onCommit?.(next),
        });
    });
</script>

<!-- Splitter.svelte -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex (a focusable separator is the WAI-ARIA window splitter pattern) -->
<div
    bind:this={separator}
    class={["splitter", className]}
    role="separator"
    aria-label={label}
    aria-orientation={orientation}
    tabindex="0"
    aria-valuenow={position}
    aria-valuemin={min}
    aria-valuemax={max}
    {...restProps}
></div>
