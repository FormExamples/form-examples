<script lang="ts">
    // CalendarTableTH component
    //
    // A column header cell within a CalendarTable, rendered as a <th> element.
    // Used inside a <CalendarTableRow> within <CalendarTableHead> to label the
    // columns of the calendar grid (e.g. day-of-week labels).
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
    //   <CalendarTableHead>
    //     <CalendarTableRow>
    //       <CalendarTableTH>Mon</CalendarTableTH>
    //       <CalendarTableTH>Tue</CalendarTableTH>
    //     </CalendarTableRow>
    //   </CalendarTableHead>
    //
    // Keyboard:
    //   None — <th> is not interactive.
    //
    // Accessibility:
    //   - <th scope="col"> associates the header with its column for assistive tech
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Must be used inside a <tr> within a CalendarTable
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

<!-- CalendarTableTH.svelte -->
<th
    class={["calendar-table-th", className]}
    {scope}
    colspan={colspan || undefined}
    {rowspan}
    {...restProps}
>
    {#if children}{@render children?.()}{/if}
</th>
