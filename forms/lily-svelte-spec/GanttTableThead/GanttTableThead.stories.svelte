<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import GanttTable from "../GanttTable/GanttTable.svelte";
    import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
    import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
    import GanttTableTD from "../GanttTableTD/GanttTableTD.svelte";
    import GanttTableThead from "./GanttTableThead.svelte";
    const { Story } = defineMeta({ title: "Headless/GanttTableThead", component: GanttTableThead });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getAllByRole("columnheader")).toHaveLength(2);
        const table = canvas.getByRole("grid", { name: "Release schedule" });
        const first = canvas.getByText("Build");
        const next = canvas.getByText("Test");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <GanttTable label="Release schedule"
        ><GanttTableThead
            ><GanttTableTr><th scope="col">Week one</th><th scope="col">Week two</th></GanttTableTr
            ></GanttTableThead
        ><GanttTableTbody
            ><GanttTableTr
                ><GanttTableTD active>Build</GanttTableTD><GanttTableTD>Test</GanttTableTD
                ></GanttTableTr
            ></GanttTableTbody
        ></GanttTable
    >
</Story>
