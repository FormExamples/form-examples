<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import GanttTable from "./GanttTable.svelte";
    const { Story } = defineMeta({ title: "Headless/GanttTable", component: GanttTable });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("grid", { name: "Release schedule" })).toBeInTheDocument();
        const start = canvas.getByText("In progress");
        start.focus();
        await expect(start).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByText("In progress")).toHaveFocus();
        await userEvent.keyboard("{End}");
        await expect(canvas.getByText("Complete")).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByText("Launch")).toHaveFocus();
    }}
>
    <GanttTable
        label="Release schedule"
        onkeydown={(event) => {
            if (event.key === "ArrowRight") event.preventDefault();
        }}
    >
        <thead>
            <tr>
                <th scope="col">Task</th>
                <th scope="col">Week 1</th>
                <th scope="col">Week 2</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Review</td>
                <td>In progress</td>
                <td>Complete</td>
            </tr>
            <tr>
                <td>Release</td>
                <td>Planned</td>
                <td>Launch</td>
            </tr>
        </tbody>
    </GanttTable>
</Story>
