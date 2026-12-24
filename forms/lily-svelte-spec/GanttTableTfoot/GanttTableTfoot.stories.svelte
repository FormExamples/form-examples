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
    import GanttTableThead from "../GanttTableThead/GanttTableThead.svelte";
    import GanttTableTfoot from "./GanttTableTfoot.svelte";
    const { Story } = defineMeta({ title: "Headless/GanttTableTfoot", component: GanttTableTfoot });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getAllByRole("columnheader")).toHaveLength(2);
        await expect(canvas.getByText("2 weeks").closest("tfoot")).toBeInTheDocument();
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
        ><GanttTableTfoot><GanttTableTr><td colspan="2">2 weeks</td></GanttTableTr></GanttTableTfoot
        ></GanttTable
    >
</Story>
