<script lang="ts">
    // TreeSelect component
    //
    // A select dropdown showing a tree of hierarchical options. Renders a
    // trigger button with role="combobox" and a tree panel.
    // Use bind:expanded to follow the panel and onSelect to format the display value.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — string, optional when a visible label names the combobox.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   expanded — boolean, default false. Whether the tree panel is open.
    //   disabled — boolean, default false.
    //   multiple — boolean, default false. Whether multiple selection is allowed.
    //   placeholder — string, optional.
    //   value — string, optional. Display value.
    //   onclick — (event: MouseEvent) => void, optional. Called before toggling. Calling preventDefault cancels the toggle.
    //   children — Snippet, optional. Tree content (typically TreeNav/TreeList).
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Accessibility:
    //   - role="combobox" with aria-haspopup="tree", aria-expanded, aria-label,
    //     data-multiple="true" when multiple=true (aria-multiselectable is not
    //     valid on a combobox; the consumer's role="tree" carries it).
    //   - Trigger is a native <button>.
    //
    // Internationalization:
    //   - label, placeholder, value all come through props.
    //
    // Claude rules:
    //   - Headless: no styles.
    //   - Give the trigger an accessible name.
    //
    // References:
    //   - Ant Design TreeSelect: https://ant.design/components/tree-select
    //   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

    import { compositeAria } from "../Field/composite-aria";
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
        multiple = false,
        placeholder = undefined,
        value = undefined,
        onclick = undefined,
        children = undefined,
        ...restProps
    }: {
        /** CSS class appended to the base class */
        class?: string;
        /** Accessible label for the trigger */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's (its inputId); a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby. Takes precedence over the forwarded name (tasks.md P85-T24). */
        labelledBy?: string;
        /** Whether the tree panel is open */
        expanded?: boolean;
        /** Called with the chosen item, its path and every selected value */
        onSelect?: (selection: TreeSelection) => void;
        /** Whether the trigger is disabled */
        disabled?: boolean;
        /** Whether multiple selection is allowed */
        multiple?: boolean;
        /** Placeholder text on the trigger */
        placeholder?: string;
        /** Display value */
        value?: string;
        /** Trigger click handler */
        onclick?: (event: MouseEvent) => void;
        /** Tree content */
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        | "class"
        | "label"
        | "expanded"
        | "onSelect"
        | "disabled"
        | "multiple"
        | "placeholder"
        | "value"
        | "onclick"
        | "children"
    > = $props();

    const uid = $props.id();
    const panelId = `tree-select-panel-${uid}`;
    const aria = $derived(compositeAria(restProps, { label, inputId, labelledBy }));
    let rootEl = $state<HTMLElement>();

    const open = $derived(expanded && !disabled);
    $effect(() => {
        if (disabled && expanded) expanded = false;
    });

    $effect(() => {
        if (!rootEl || disabled) return;
        // Prepare branches for openings requested through bind:expanded too.
        if (expanded) void multiple;
        return attachTreePopup(rootEl, {
            onOpen: (open) => (expanded = open),
            onSelect: (selection) => onSelect?.(selection),
        });
    });
</script>

<!-- TreeSelect.svelte -->
<div
    bind:this={rootEl}
    class={["tree-select", className]}
    data-multiple={multiple || undefined}
    {...restProps}
    {...aria.wrapper}
>
    <!-- Run the caller before the tree helper’s native click listener so preventDefault can veto opening. -->
    <button
        class="tree-select-trigger"
        type="button"
        role="combobox"
        aria-haspopup="tree"
        aria-controls={panelId}
        aria-expanded={open}
        id={inputId}
        {...aria.control}
        {disabled}
        onclickcapture={onclick}
    >
        {value ?? placeholder ?? ""}
    </button>
    <div
        class="tree-select-panel"
        id={panelId}
        popover="manual"
        use:popoverState={open}
    >
        {#if children}{@render children()}{/if}
    </div>
</div>
