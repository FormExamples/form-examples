<script lang="ts">
    // DataTable component
    //
    // An interactive data table that displays structured information in rows and
    // columns as a grid widget. Renders a <table> element with role="grid" and an
    // accessible label. Supports an optional visible caption. Commonly used for
    // sortable tables, editable spreadsheets, and interactive data grids.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name describing the table content.
    //   caption — string, optional. Visible caption text displayed above the table.
    //   children — Snippet, required. DataTableHead, DataTableBody, DataTableFoot elements.
    //   ...restProps — additional HTML attributes spread onto the <table>.
    //
    // Syntax:
    //   <DataTable label="User accounts">
    //     <DataTableHead><DataTableRow><th scope="col">Name</th></DataTableRow></DataTableHead>
    //     <DataTableBody><DataTableRow><DataTableTD>Alice</DataTableTD></DataTableRow></DataTableBody>
    //   </DataTable>
    //
    // Examples:
    //   <!-- Table with visible caption -->
    //   <DataTable label="Sales data" caption="Quarterly sales">
    //     <DataTableHead>
    //       <DataTableRow><th scope="col">Month</th><th scope="col">Revenue</th></DataTableRow>
    //     </DataTableHead>
    //     <DataTableBody>
    //       <DataTableRow><DataTableTD>January</DataTableTD><DataTableTD>$10,000</DataTableTD></DataTableRow>
    //     </DataTableBody>
    //   </DataTable>
    //
    // Keyboard:
    //   Arrows, Home, End, Ctrl+Home, Ctrl+End, PageUp, PageDown, Enter, F2 and Escape over the cells, with one tab stop; data-consumer-keys on the root turns them off.
    //
    // Accessibility:
    //   - role="grid" identifies the table as an interactive grid widget
    //   - aria-label provides an accessible name describing the table content
    //   - <caption> provides a visible accessible name when the caption prop is set
    //
    // Internationalization:
    //   - The label and caption props provide all text; no hardcoded strings
    //   - All cell content is provided by consumers through children
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Compound component: use with DataTableHead, DataTableBody, DataTableFoot,
    //     DataTableRow, DataTableTD, and DataTableTH
    //
    // References:
    //   - WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { warnMissingName } from "../dev-warning";
    import { gridNavigation } from "./grid-navigation";

    let {
        class: className = "",
        label,
        caption = undefined,
        children,
        ...restProps
    }: {
        /** Accessible name describing the table content. */
        label: string;
        /** Visible caption for the table. */
        caption?: string;
        /** Table content (DataTableHead, DataTableBody, etc.). */
        children: Snippet;
    } & Omit<SvelteHTMLElements["table"], "label" | "caption" | "children"> = $props();

    $effect(() =>
        warnMissingName(
            "DataTable",
            label?.trim(),
            restProps["aria-label"]?.trim(),
            restProps["aria-labelledby"]?.trim(),
            caption?.trim(),
        ),
    );

    const { track, navigate } = gridNavigation(() => restProps);
</script>

<!-- DataTable.svelte -->
<table
    class={["data-table", className]}
    role="grid"
    aria-label={label?.trim() ? label : undefined}
    {...restProps}
    {@attach track}
    onkeydown={navigate}
>
    {#if caption}
        <caption>{caption}</caption>
    {/if}
    {@render children?.()}
</table>
