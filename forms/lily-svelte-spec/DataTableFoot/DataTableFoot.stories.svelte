<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DataTable from "../DataTable/DataTable.svelte";
    import DataTableBody from "../DataTableBody/DataTableBody.svelte";
    import DataTableRow from "../DataTableRow/DataTableRow.svelte";
    import DataTableTD from "../DataTableTD/DataTableTD.svelte";
    import DataTableHead from "../DataTableHead/DataTableHead.svelte";
    import DataTableFoot from "./DataTableFoot.svelte";
    const { Story } = defineMeta({ title: "Headless/DataTableFoot", component: DataTableFoot });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getAllByRole("columnheader")).toHaveLength(2);
        await expect(canvas.getByText("Total £3").closest("tfoot")).toBeInTheDocument();
        const table = canvas.getByRole("grid", { name: "Reservation fees" });
        const first = canvas.getByText("Printing");
        const next = canvas.getByText("£3");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <DataTable label="Reservation fees"
        ><DataTableHead
            ><DataTableRow><th scope="col">Item</th><th scope="col">Cost</th></DataTableRow
            ></DataTableHead
        ><DataTableBody
            ><DataTableRow
                ><DataTableTD active>Printing</DataTableTD><DataTableTD>£3</DataTableTD
                ></DataTableRow
            ></DataTableBody
        ><DataTableFoot><DataTableRow><td colspan="2">Total £3</td></DataTableRow></DataTableFoot
        ></DataTable
    >
</Story>
