<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect, waitFor } from "storybook/test";
    import Tooltip from "./Tooltip.svelte";

    const { Story } = defineMeta({
        title: "Headless/Tooltip",
        component: Tooltip,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button");
        trigger.focus();
        await waitFor(() => expect(canvas.getByRole("tooltip")).toBeVisible());
        await expect(trigger).toHaveAccessibleDescription("Only you can see this draft.");
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(canvas.queryByRole("tooltip")).toBeNull());
        await expect(trigger).toHaveFocus();
    }}
>
    <button
        type="button"
        id="save-draft"
        aria-describedby="draft-tip">Save draft</button
    >
    <Tooltip
        id="draft-tip"
        triggerId="save-draft"
        label="Only you can see this draft."
    />
</Story>
