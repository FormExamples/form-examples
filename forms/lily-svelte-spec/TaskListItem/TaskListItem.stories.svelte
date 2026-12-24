<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TaskListItem from "./TaskListItem.svelte";

    const { Story } = defineMeta({
        title: "Headless/TaskListItem",
        component: TaskListItem,
    });
</script>

<script lang="ts">
    let done = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Task List Item" }}
/>

<Story
    name="Restore saved progress"
    asChild
    play={async ({ canvas, userEvent }) => {
        const task = canvas.getByRole("checkbox", { name: "Review the draft" });
        await expect(canvas.getByRole("checkbox", { name: "Publish" })).toBeDisabled();
        await userEvent.click(task);
        await expect(canvas.getByText("In progress")).toBeVisible();
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByText("Complete")).toBeVisible());
        await expect(task).toBeChecked();
    }}
>
    <div>
        <form>
            <ul>
                <TaskListItem
                    label="Review the draft"
                    bind:checked={done}
                />
                <TaskListItem
                    label="Publish"
                    disabled
                />
            </ul>
            <button type="reset">Reset</button>
        </form>
        <output>{done ? "Complete" : "In progress"}</output>
    </div>
</Story>
