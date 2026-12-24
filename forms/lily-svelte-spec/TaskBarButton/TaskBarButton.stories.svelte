<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import TaskBar from "../TaskBar/TaskBar.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TaskBarButton from "./TaskBarButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/TaskBarButton",
        component: TaskBarButton,
    });
</script>

<script lang="ts">
    let allowed = $state(false);
    let done = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const action = canvas.getByRole("button", { name: "Resume" });
        await expect(action).toHaveAttribute("aria-disabled", "true");
        await expect(action).toHaveAttribute("tabindex", "-1");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Allow Resume" }));
        await expect(action).toHaveAttribute("tabindex", "0");
        action.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Resumed");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={allowed}
            /> Allow Resume</label
        >
        <TaskBar label="Actions">
            <TaskBarButton
                aria-disabled={!allowed}
                onclick={() => (done = true)}>Resume</TaskBarButton
            >
        </TaskBar>
        <output>{done ? "Resumed" : ""}</output>
    </div>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Resume" })).toBeDisabled();
    }}
>
    <TaskBar label="Actions">
        <TaskBarButton disabled>Resume</TaskBarButton>
    </TaskBar>
</Story>
