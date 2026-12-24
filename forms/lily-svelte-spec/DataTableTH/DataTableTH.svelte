<script lang="ts">
    // DataTableTH component
    //
    // A column header cell within a DataTable, rendered as a <th> element.
    // Used inside a <DataTableRow> within <DataTableHead> to label the columns
    // of the data table.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   colspan — number, optional. Number of columns this header cell spans.
    //   rowspan — number, optional. Number of rows to span, or zero for the rest of the row group.
    //   scope — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
    //   children — Snippet, optional. Header cell content.
    //   ...restProps — additional HTML attributes spread onto the <th>.
    //
    // Syntax:
    //   <DataTableHead>
    //     <DataTableRow>
    //       <DataTableTH>Name</DataTableTH>
    //       <DataTableTH>Email</DataTableTH>
    //     </DataTableRow>
    //   </DataTableHead>
    //
    // Keyboard:
    //   None — <th> is not interactive.
    //
    // Accessibility:
    //   - <th scope="col"> associates the header with its column for assistive tech
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Must be used inside a <tr> within a DataTable
    //   - All header text is provided by the consumer via children
    //
    // References:
    //   - HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        colspan,
        rowspan,
        scope = "col",
        children,
        ...restProps
    }: {
        /** Number of columns this header cell spans. */
        colspan?: number;
        /** Number of rows to span, or zero for the rest of the row group. */
        rowspan?: number;
        /** Header scope. */
        scope?: "col" | "row" | "colgroup" | "rowgroup";
        /** Header cell content. */
        children?: Snippet;
    } & Omit<SvelteHTMLElements["th"], "colspan" | "rowspan" | "scope" | "children"> = $props();
</script>

<!-- DataTableTH.svelte -->
<th
    class={["data-table-th", className]}
    {scope}
    colspan={colspan || undefined}
    {rowspan}
    {...restProps}
>
    {#if children}{@render children?.()}{/if}
</th>
