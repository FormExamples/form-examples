<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import KanbanTable from "../KanbanTable/KanbanTable.svelte";
    import KanbanTableBody from "../KanbanTableBody/KanbanTableBody.svelte";
    import KanbanTableRow from "../KanbanTableRow/KanbanTableRow.svelte";
    import KanbanTableTD from "../KanbanTableTD/KanbanTableTD.svelte";
    import KanbanTableHead from "../KanbanTableHead/KanbanTableHead.svelte";
    import KanbanTableFoot from "./KanbanTableFoot.svelte";
    const { Story } = defineMeta({ title: "Headless/KanbanTableFoot", component: KanbanTableFoot });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getAllByRole("columnheader")).toHaveLength(2);
        await expect(canvas.getByText("2 tasks").closest("tfoot")).toBeInTheDocument();
        const table = canvas.getByRole("grid", { name: "Project status" });
        const first = canvas.getByText("Design");
        const next = canvas.getByText("Review");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <KanbanTable label="Project status"
        ><KanbanTableHead
            ><KanbanTableRow
                ><th scope="col">In progress</th><th scope="col">Done</th></KanbanTableRow
            ></KanbanTableHead
        ><KanbanTableBody
            ><KanbanTableRow
                ><KanbanTableTD active>Design</KanbanTableTD><KanbanTableTD>Review</KanbanTableTD
                ></KanbanTableRow
            ></KanbanTableBody
        ><KanbanTableFoot
            ><KanbanTableRow><td colspan="2">2 tasks</td></KanbanTableRow></KanbanTableFoot
        ></KanbanTable
    >
</Story>
