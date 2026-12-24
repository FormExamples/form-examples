<script lang="ts">
    // Tooltip component
    //
    // A headless tooltip that displays brief, contextual information when made
    // visible. Uses role="tooltip" for semantic identification and is designed
    // to be linked to a trigger element via aria-describedby, providing
    // supplementary text that screen readers can announce. Tooltips are used to
    // clarify the function or meaning of elements without cluttering the interface.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. The tooltip text content.
    //   visible — boolean, default false. Bindable boolean controlling visibility.
    //   trigger — optional element that controls visibility on hover and keyboard focus.
    //   triggerId — optional id in the tooltip’s own DOM tree. An explicit trigger takes priority.
    //   id — string, default undefined. Optional id for aria-describedby linking to trigger element.
    //   ...restProps — additional HTML attributes spread onto the tooltip <div>.
    //
    // Syntax:
    //   <Tooltip id="tip" label="Additional info" bind:visible={showTip} />
    //
    // Examples:
    //   <!-- Tooltip linked to a trigger button -->
    //   <button id="save" aria-describedby="tip">Save</button>
    //   <Tooltip id="tip" triggerId="save" label="Save a draft" />
    //
    // Keyboard:
    //   - Escape dismisses the tooltip when a trigger is supplied.
    //   - Tooltip itself does not receive focus; it describes another element
    //
    // Accessibility:
    //   - role="tooltip" identifies the element as a tooltip popup
    //   - id enables aria-describedby linking to the trigger element
    //   - Always rendered as popover="manual"; hidden (display: none) when not visible
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Without a trigger the consumer manages visibility, including Escape.
    //
    // References:
    //   - WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
    //   - MDN aria-describedby: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName, warnMissingProp } from "../dev-warning";
    import { popoverState } from "../Popover/popover.js";
    import { tooltipTrigger } from "../tooltip-trigger.js";

    let {
        class: className = "",
        label,
        visible = $bindable(false),
        id = undefined,
        triggerId = undefined,
        trigger = undefined,
        ...restProps
    }: {
        /** Tooltip text content. */
        label: string;
        /** Whether the tooltip is visible. Bindable. */
        visible?: boolean;
        /** Optional id for aria-describedby linking. */
        id?: string;
        /** Id of the trigger. When set, the tooltip shows on its hover and keyboard focus, and Escape dismisses it. */
        triggerId?: string;
        /**
         * The trigger element itself, instead of its id: for a trigger with no id, in a portal or a shadow root, or bound
         * with `bind:this`. It wins over `triggerId`; the tooltip wires to it once it is set (tasks.md P85-T10).
         */
        trigger?: HTMLElement;
    } & Omit<
        SvelteHTMLElements["div"],
        "label" | "visible" | "id" | "triggerId" | "trigger"
    > = $props();

    $effect(() =>
        warnMissingName("Tooltip", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );

    let node: HTMLDivElement;
    $effect(() => {
        if (!trigger && !triggerId) return;
        // Resolve IDs in the same tree as aria-describedby. A document and
        // its shadow roots can each contain a trigger with the same id.
        const root = node.getRootNode() as Document | ShadowRoot;
        const target = trigger ?? (triggerId && root.getElementById?.(triggerId));
        if (!target) {
            warnMissingProp(
                "Tooltip",
                "trigger element",
                undefined,
                `Nothing has the id "${triggerId}", so it never shows.`,
            );
            return;
        }
        const controller = tooltipTrigger(target, node, {
            onChange: (next) => (visible = next),
        });
        return () => {
            controller.destroy();
            // A trigger removed while it is hovered or focused sends no leaving event.
            visible = false;
        };
    });
</script>

<!-- Tooltip.svelte -->
<div
    bind:this={node}
    class={["tooltip", className]}
    role="tooltip"
    popover="manual"
    use:popoverState={visible}
    {id}
    {...restProps}
>
    {label}
</div>
