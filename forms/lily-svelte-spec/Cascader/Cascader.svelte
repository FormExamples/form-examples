<script lang="ts">
    // Cascader component
    //
    // A multi-level dropdown for selecting a value from a hierarchy. The headless
    // implementation renders a combobox container with a trigger button and a
    // panel that consumers fill with nested option lists. Consumers control
    // expansion and selection state.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — string, REQUIRED. aria-label for the combobox.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   expanded — boolean, default false. Whether the panel is open.
    //   disabled — boolean, default false.
    //   placeholder — string, optional. Placeholder text on the trigger button.
    //   value — string, optional. Display value (consumer formats path).
    //   onclick — (event: MouseEvent) => void, optional. Trigger click handler.
    //   children — Snippet, optional. Panel content (typically nested option lists).
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <Cascader label="Region" expanded={open} value={path} onclick={toggle}>
    //     {#snippet children()}…{/snippet}
    //   </Cascader>
    //
    // Accessibility:
    //   - role="combobox" with aria-haspopup="tree", aria-expanded, aria-label.
    //   - Trigger is a native <button> for keyboard support.
    //
    // Internationalization:
    //   - label, placeholder, and value all come through props.
    //
    // Claude rules:
    //   - Headless: no styles, no internal state.
    //   - label is REQUIRED.
    //
    // References:
    //   - Ant Design Cascader: https://ant.design/components/cascader
    //   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { attachTreePopup, type TreeSelection } from "../widget-keys";

    import { popoverState } from "../Popover/popover.js";

    let {
        class: className = "",
        label = undefined,
        inputId = undefined,
        labelledBy = undefined,
        expanded = $bindable(false),
        onSelect = undefined,
        disabled = false,
        placeholder = undefined,
        value = undefined,
        onclick = undefined,
        children = undefined,
        ...restProps
    }: {
        /** CSS class appended to the base class */
        class?: string;
        /** Accessible label (REQUIRED) */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's (its inputId); a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby: aria-labelledby passed through the rest props lands on the root, which names nothing a screen reader stops on (tasks.md P85-T24). */
        labelledBy?: string;
        /** Whether the panel is open */
        expanded?: boolean;
        /** Called with the chosen item, its path and every selected value */
        onSelect?: (selection: TreeSelection) => void;
        /** Whether the cascader is disabled */
        disabled?: boolean;
        /** Placeholder text on the trigger when no value is selected */
        placeholder?: string;
        /** Display value (consumer formats path) */
        value?: string;
        /** Trigger click handler */
        onclick?: (event: MouseEvent) => void;
        /** Panel content */
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        | "class"
        | "label"
        | "expanded"
        | "onSelect"
        | "disabled"
        | "placeholder"
        | "value"
        | "onclick"
        | "children"
    > = $props();

    let rootEl = $state<HTMLElement>();

    $effect(() =>
        attachTreePopup(rootEl!, {
            exclusive: true,
            onOpen: (open) => (expanded = open),
            onSelect: (selection) => onSelect?.(selection),
        }),
    );
</script>

<!-- Cascader.svelte -->
<div
    bind:this={rootEl}
    class={["cascader", className]}
    {...restProps}
>
    <!-- svelte-ignore a11y_role_has_required_aria_props (attachTreePopup sets aria-controls on mount: it gives the panel its id) -->
    <button
        class="cascader-trigger"
        type="button"
        role="combobox"
        aria-haspopup="tree"
        aria-expanded={expanded}
        id={inputId}
        aria-labelledby={labelledBy}
        aria-label={label || undefined}
        {disabled}
        {onclick}
    >
        {value ?? placeholder ?? ""}
    </button>
    <div
        class="cascader-panel"
        popover="manual"
        use:popoverState={expanded}
    >
        {#if children}{@render children()}{/if}
    </div>
</div>
