<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import KanbanTable from "./KanbanTable.svelte";
    const { Story } = defineMeta({ title: "Headless/KanbanTable", component: KanbanTable });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const start = canvas.getByText("Plan");
        start.focus();
        await expect(start).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(canvas.getByText("Build")).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByText("Review")).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByText("Translate")).toHaveFocus();
    }}
>
    <KanbanTable
        label="Project board"
        dir="rtl"
    >
        <thead>
            <tr>
                <th scope="col">Backlog</th>
                <th scope="col">In progress</th>
                <th scope="col">Done</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Plan</td>
                <td>Build</td>
                <td>Research</td>
            </tr>
            <tr>
                <td>Translate</td>
                <td>Review</td>
                <td>Design</td>
            </tr>
        </tbody>
    </KanbanTable>
</Story>
