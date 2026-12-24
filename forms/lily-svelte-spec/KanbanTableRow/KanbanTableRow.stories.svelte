<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import KanbanTable from "../KanbanTable/KanbanTable.svelte";
    import KanbanTableBody from "../KanbanTableBody/KanbanTableBody.svelte";
    import KanbanTableRow from "./KanbanTableRow.svelte";
    import KanbanTableTD from "../KanbanTableTD/KanbanTableTD.svelte";
    const { Story } = defineMeta({ title: "Headless/KanbanTableRow", component: KanbanTableRow });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const table = canvas.getByRole("grid", { name: "Project status" });
        const first = canvas.getByText("Design");
        const next = canvas.getByText("Review");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toHaveFocus();
        await expect(first).toHaveAttribute("tabindex", "-1");
        await expect(next).toHaveAttribute("tabindex", "0");
        await expect(next).not.toHaveAttribute("aria-selected");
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
