<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import GanttTable from "../GanttTable/GanttTable.svelte";
    import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
    import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
    import GanttTableTD from "./GanttTableTD.svelte";
    const { Story } = defineMeta({ title: "Headless/GanttTableTD", component: GanttTableTD });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const table = canvas.getByRole("grid", { name: "Release schedule" });
        const first = canvas.getByText("Build");
        const next = canvas.getByText("Test");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toHaveFocus();
        await expect(first).toHaveAttribute("tabindex", "-1");
        await expect(next).toHaveAttribute("tabindex", "0");
        await expect(next).not.toHaveAttribute("aria-selected");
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
