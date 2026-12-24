<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TableTD from "./TableTD.svelte";
    import Table from "../Table/Table.svelte";
    import TableTH from "../TableTH/TableTH.svelte";
    const { Story } = defineMeta({ title: "Headless/TableTD", component: TableTD });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("cell", { name: "Monday" })).toHaveAttribute("rowspan", "0");
        await expect(canvas.getAllByRole("rowheader")).toHaveLength(2);
    }}
>
    <Table>
        <caption>Delivery dates</caption>
        <thead>
            <tr>
                <TableTH>Order</TableTH>
                <TableTH>Delivery</TableTH>
            </tr>
        </thead>
        <tbody>
            <tr>
                <TableTH scope="row">A12</TableTH>
                <TableTD rowSpan={0}>Monday</TableTD>
            </tr>
            <tr>
                <TableTH scope="row">B37</TableTH>
            </tr>
        </tbody>
    </Table>
</Story>
