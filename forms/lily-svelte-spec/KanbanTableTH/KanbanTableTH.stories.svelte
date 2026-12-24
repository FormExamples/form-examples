<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import KanbanTableTH from "./KanbanTableTH.svelte";
    import KanbanTable from "../KanbanTable/KanbanTable.svelte";
    const { Story } = defineMeta({ title: "Headless/KanbanTableTH", component: KanbanTableTH });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const first = canvas.getByText("Team");
        await expect(first).toHaveAttribute("rowspan", "0");
        await expect(first).toHaveAttribute("scope", "col");
        const group = canvas.getByText("Active");
        await expect(group).toHaveAttribute("colspan", "2");
        await expect(group).toHaveAttribute("scope", "colgroup");
    }}
>
    <KanbanTable label="Work in progress">
        <colgroup span={1}></colgroup>
        <colgroup span={2}></colgroup>
        <thead>
            <tr>
                <KanbanTableTH rowspan={0}>Team</KanbanTableTH>
                <KanbanTableTH
                    scope="colgroup"
                    colspan={2}>Active</KanbanTableTH
                >
            </tr>
            <tr>
                <KanbanTableTH>Planning</KanbanTableTH>
                <KanbanTableTH>Building</KanbanTableTH>
            </tr>
        </thead>
    </KanbanTable>
</Story>
