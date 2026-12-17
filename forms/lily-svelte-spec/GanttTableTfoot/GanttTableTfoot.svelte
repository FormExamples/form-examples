<script lang="ts">
    // GanttTableTfoot component
    //
    // The footer section of a GanttTable, rendered as a <tfoot> element.
    // Contains GanttTableTr elements with summary or aggregate data cells.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   children — Snippet, required. GanttTableTr elements with footer cells.
    //   ...restProps — additional HTML attributes spread onto the <tfoot>.
    //
    // Syntax:
    //   <GanttTableTfoot>
    //     <GanttTableTr>
    //       <GanttTableTD>Total: 12 tasks</GanttTableTD>
    //     </GanttTableTr>
    //   </GanttTableTfoot>
    //
    // Keyboard:
    //   None built-in — keyboard navigation handled at the GanttTable grid level.
    //
    // Accessibility:
    //   - <tfoot> provides structural footer semantics for the table
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Must be used inside a GanttTable
    //   - No internal state — purely a structural wrapper
    //
    // References:
    //   - HTML tfoot element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tfoot

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        children,
        ...restProps
    }: {
        /** GanttTableTr elements with footer cells. */
        children: Snippet;
    } & Omit<SvelteHTMLElements["tfoot"], "children"> = $props();
</script>

<!-- GanttTableTfoot.svelte -->
<tfoot
    class={["gantt-table-tfoot", className]}
    {...restProps}
>
    {@render children?.()}
</tfoot>
