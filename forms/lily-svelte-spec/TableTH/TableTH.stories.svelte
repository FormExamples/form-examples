<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TableTH from "./TableTH.svelte";
    import Table from "../Table/Table.svelte";
    const { Story } = defineMeta({ title: "Headless/TableTH", component: TableTH });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const first = canvas.getByText("Region");
        await expect(first).toHaveAttribute("rowspan", "0");
        await expect(first).toHaveAttribute("scope", "col");
        const group = canvas.getByText("Quarter");
        await expect(group).toHaveAttribute("colspan", "2");
        await expect(group).toHaveAttribute("scope", "colgroup");
    }}
>
    <Table label="Sales">
        <colgroup span={1}></colgroup>
        <colgroup span={2}></colgroup>
        <thead>
            <tr>
                <TableTH rowSpan={0}>Region</TableTH>
                <TableTH
                    scope="colgroup"
                    colSpan={2}>Quarter</TableTH
                >
            </tr>
            <tr>
                <TableTH>January</TableTH>
                <TableTH>February</TableTH>
            </tr>
        </thead>
    </Table>
</Story>
