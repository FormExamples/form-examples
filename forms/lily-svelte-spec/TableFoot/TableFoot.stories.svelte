<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Table from "../Table/Table.svelte";
    import TableBody from "../TableBody/TableBody.svelte";
    import TableRow from "../TableRow/TableRow.svelte";
    import TableTD from "../TableTD/TableTD.svelte";
    import TableHead from "../TableHead/TableHead.svelte";
    import TableFoot from "./TableFoot.svelte";
    const { Story } = defineMeta({ title: "Headless/TableFoot", component: TableFoot });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getAllByRole("columnheader")).toHaveLength(2);
        await expect(canvas.getByText("Total £3").closest("tfoot")).toBeInTheDocument();
        const table = canvas.getByRole("table", { name: "Reservation fees" });
        const first = canvas.getByText("Printing");
        const next = canvas.getByText("£3");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <Table label="Reservation fees"
        ><TableHead
            ><TableRow><th scope="col">Item</th><th scope="col">Cost</th></TableRow></TableHead
        ><TableBody><TableRow><TableTD>Printing</TableTD><TableTD>£3</TableTD></TableRow></TableBody
        ><TableFoot><TableRow><td colspan="2">Total £3</td></TableRow></TableFoot></Table
    >
</Story>
