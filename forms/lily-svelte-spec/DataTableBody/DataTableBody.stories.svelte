<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DataTable from "../DataTable/DataTable.svelte";
    import DataTableBody from "./DataTableBody.svelte";
    import DataTableRow from "../DataTableRow/DataTableRow.svelte";
    import DataTableTD from "../DataTableTD/DataTableTD.svelte";
    const { Story } = defineMeta({ title: "Headless/DataTableBody", component: DataTableBody });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const table = canvas.getByRole("grid", { name: "Reservation fees" });
        const first = canvas.getByText("Printing");
        const next = canvas.getByText("£3");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <DataTable label="Reservation fees"
        ><DataTableBody
            ><DataTableRow
                ><DataTableTD active>Printing</DataTableTD><DataTableTD>£3</DataTableTD
                ></DataTableRow
            ></DataTableBody
        ></DataTable
    >
</Story>
