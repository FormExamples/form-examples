<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Table from "../Table/Table.svelte";
    import TableBody from "../TableBody/TableBody.svelte";
    import TableRow from "./TableRow.svelte";
    import TableTD from "../TableTD/TableTD.svelte";
    const { Story } = defineMeta({ title: "Headless/TableRow", component: TableRow });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const table = canvas.getByRole("table", { name: "Reservation fees" });
        const first = canvas.getByText("Printing");
        const next = canvas.getByText("£3");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <Table label="Reservation fees"
        ><TableBody><TableRow><TableTD>Printing</TableTD><TableTD>£3</TableTD></TableRow></TableBody
        ></Table
    >
</Story>
