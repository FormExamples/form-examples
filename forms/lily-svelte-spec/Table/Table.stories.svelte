<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Table from "./Table.svelte";
    import TableTH from "../TableTH/TableTH.svelte";
    import TableTD from "../TableTD/TableTD.svelte";
    const { Story } = defineMeta({ title: "Headless/Table", component: Table });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("table", { name: "Order status" })).not.toHaveAttribute(
            "aria-label",
        );
        await expect(canvas.getByRole("columnheader", { name: "Status" })).toBeVisible();
        await expect(canvas.getByRole("rowheader", { name: "A12" })).toBeVisible();
        await expect(canvas.getByRole("cell", { name: "Ready" })).toBeVisible();
    }}
>
    <Table>
        <caption>Order status</caption>
        <thead>
            <tr>
                <TableTH>Order</TableTH>
                <TableTH>Status</TableTH>
            </tr>
        </thead>
        <tbody>
            <tr>
                <TableTH scope="row">A12</TableTH>
                <TableTD>Ready</TableTD>
            </tr>
        </tbody>
    </Table>
</Story>
