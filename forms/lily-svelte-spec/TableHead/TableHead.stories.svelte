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
    import TableHead from "./TableHead.svelte";
    const { Story } = defineMeta({ title: "Headless/TableHead", component: TableHead });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getAllByRole("columnheader")).toHaveLength(2);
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
        ></Table
    >
</Story>
