<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import TaskBarButton from "../TaskBarButton/TaskBarButton.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TaskBar from "./TaskBar.svelte";

    const { Story } = defineMeta({
        title: "Headless/TaskBar",
        component: TaskBar,
    });
</script>

<script lang="ts">
    let available = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("button", { name: "Notes" });
        const second = canvas.getByRole("button", { name: "Report" });
        const last = canvas.getByRole("button", { name: "Budget" });
        await expect(first).toHaveAttribute("tabindex", "0");
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect(first).toHaveFocus();
        const toggle = canvas.getByRole("checkbox", { name: "Include Notes" });
        await userEvent.click(toggle);
        await waitFor(() => expect(second).toHaveAttribute("tabindex", "0"));
        await expect(last).toHaveAttribute("tabindex", "-1");
        await expect(toggle).toHaveFocus();
        await userEvent.click(toggle);
        await expect(canvas.getByRole("button", { name: "Notes" })).toHaveAttribute(
            "tabindex",
            "-1",
        );
        second.focus();
        await userEvent.keyboard("{End}");
        await expect(last).toHaveFocus();
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={available}
            /> Include Notes</label
        >
        <TaskBar label="Open documents">
            {#if available}<TaskBarButton>Notes</TaskBarButton>{/if}
            <TaskBarButton>Report</TaskBarButton>
            <TaskBarButton>Budget</TaskBarButton>
        </TaskBar>
    </div>
</Story>
