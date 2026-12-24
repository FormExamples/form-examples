<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import KanbanTable from "../KanbanTable/KanbanTable.svelte";
    import KanbanTableBody from "./KanbanTableBody.svelte";
    import KanbanTableRow from "../KanbanTableRow/KanbanTableRow.svelte";
    import KanbanTableTD from "../KanbanTableTD/KanbanTableTD.svelte";
    const { Story } = defineMeta({ title: "Headless/KanbanTableBody", component: KanbanTableBody });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const table = canvas.getByRole("grid", { name: "Project status" });
        const first = canvas.getByText("Design");
        const next = canvas.getByText("Review");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <KanbanTable label="Project status"
        ><KanbanTableBody
            ><KanbanTableRow
                ><KanbanTableTD active>Design</KanbanTableTD><KanbanTableTD>Review</KanbanTableTD
                ></KanbanTableRow
            ></KanbanTableBody
        ></KanbanTable
    >
</Story>
