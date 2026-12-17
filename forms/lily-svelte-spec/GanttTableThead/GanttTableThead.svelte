<script lang="ts">
    // GanttTableThead component
    //
    // The header section of a GanttTable, rendered as a <thead> element.
    // Contains GanttTableTr elements with column headers for task names,
    // dates, durations, or other Gantt chart metadata.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   children — Snippet, required. GanttTableTr elements with header cells.
    //   ...restProps — additional HTML attributes spread onto the <thead>.
    //
    // Syntax:
    //   <GanttTableThead>
    //     <GanttTableTr><th>Task</th><th>Start</th><th>End</th></GanttTableTr>
    //   </GanttTableThead>
    //
    // Keyboard:
    //   None built-in — keyboard navigation handled at the GanttTable grid level.
    //
    // Accessibility:
    //   - <thead> provides structural header semantics for the table
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Must be used inside a GanttTable
    //   - No internal state — purely a structural wrapper
    //
    // References:
    //   - HTML thead element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/thead

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        children,
        ...restProps
    }: {
        /** GanttTableTr elements with header cells. */
        children: Snippet;
    } & Omit<SvelteHTMLElements["thead"], "children"> = $props();
</script>

<!-- GanttTableThead.svelte -->
<thead
    class={["gantt-table-thead", className]}
    {...restProps}
>
    {@render children?.()}
</thead>
