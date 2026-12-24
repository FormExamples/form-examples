<script lang="ts">
    // TableTD component
    //
    // A data cell within a Table, rendered as a <td> element. Used inside a
    // <TableRow> within <TableBody> or <TableFoot> to hold one cell of data.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   colSpan — number, optional. Number of columns this cell spans.
    //   rowSpan — number, optional. Number of rows to span, or zero for the rest of the row group.
    //   children — Snippet, optional. Cell content.
    //   ...restProps — additional HTML attributes spread onto the <td>.
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Must be used inside a <tr> within a Table
    //
    // References:
    //   - HTML td element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/td

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        colSpan = undefined,
        rowSpan = undefined,
        children,
        ...restProps
    }: {
        /** Number of columns this cell spans. */
        colSpan?: number;
        /** Number of rows to span, or zero for the rest of the row group. */
        rowSpan?: number;
        /** Cell content. */
        children?: Snippet;
    } & Omit<SvelteHTMLElements["td"], "colSpan" | "rowSpan" | "children"> = $props();
</script>

<!-- TableTD.svelte -->
<td
    class={["table-td", className]}
    colspan={colSpan || undefined}
    rowspan={rowSpan}
    {...restProps}
>
    {@render children?.()}
</td>
