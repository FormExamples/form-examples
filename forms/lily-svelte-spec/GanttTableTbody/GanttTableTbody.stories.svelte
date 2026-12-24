<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import GanttTable from "../GanttTable/GanttTable.svelte";
    import GanttTableTbody from "./GanttTableTbody.svelte";
    import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
    import GanttTableTD from "../GanttTableTD/GanttTableTD.svelte";
    const { Story } = defineMeta({ title: "Headless/GanttTableTbody", component: GanttTableTbody });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const table = canvas.getByRole("grid", { name: "Release schedule" });
        const first = canvas.getByText("Build");
        const next = canvas.getByText("Test");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <GanttTable label="Release schedule"
        ><GanttTableTbody
            ><GanttTableTr
                ><GanttTableTD active>Build</GanttTableTD><GanttTableTD>Test</GanttTableTD
                ></GanttTableTr
            ></GanttTableTbody
        ></GanttTable
    >
</Story>
