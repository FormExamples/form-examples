<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import GanttTableTH from "./GanttTableTH.svelte";
    import GanttTable from "../GanttTable/GanttTable.svelte";
    const { Story } = defineMeta({ title: "Headless/GanttTableTH", component: GanttTableTH });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const first = canvas.getByText("Phase");
        await expect(first).toHaveAttribute("rowspan", "0");
        await expect(first).toHaveAttribute("scope", "col");
        const group = canvas.getByText("Quarter");
        await expect(group).toHaveAttribute("colspan", "2");
        await expect(group).toHaveAttribute("scope", "colgroup");
    }}
>
    <GanttTable label="Delivery plan">
        <colgroup span={1}></colgroup>
        <colgroup span={2}></colgroup>
        <thead>
            <tr>
                <GanttTableTH rowspan={0}>Phase</GanttTableTH>
                <GanttTableTH
                    scope="colgroup"
                    colspan={2}>Quarter</GanttTableTH
                >
            </tr>
            <tr>
                <GanttTableTH>January</GanttTableTH>
                <GanttTableTH>February</GanttTableTH>
            </tr>
        </thead>
    </GanttTable>
</Story>
