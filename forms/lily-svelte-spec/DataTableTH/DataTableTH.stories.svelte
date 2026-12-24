<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DataTableTH from "./DataTableTH.svelte";
    import DataTable from "../DataTable/DataTable.svelte";
    const { Story } = defineMeta({ title: "Headless/DataTableTH", component: DataTableTH });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const first = canvas.getByText("Product");
        await expect(first).toHaveAttribute("rowspan", "0");
        await expect(first).toHaveAttribute("scope", "col");
        const group = canvas.getByText("Region");
        await expect(group).toHaveAttribute("colspan", "2");
        await expect(group).toHaveAttribute("scope", "colgroup");
    }}
>
    <DataTable label="Sales">
        <colgroup span={1}></colgroup>
        <colgroup span={2}></colgroup>
        <thead>
            <tr>
                <DataTableTH rowspan={0}>Product</DataTableTH>
                <DataTableTH
                    scope="colgroup"
                    colspan={2}>Region</DataTableTH
                >
            </tr>
            <tr>
                <DataTableTH>North</DataTableTH>
                <DataTableTH>South</DataTableTH>
            </tr>
        </thead>
    </DataTable>
</Story>
