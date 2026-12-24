<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import IconButton from "./IconButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/IconButton",
        component: IconButton,
    });
</script>

<script lang="ts">
    let pinned = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Pin item" });
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-pressed", "true");
        await userEvent.keyboard(" ");
        await expect(button).toHaveAttribute("aria-pressed", "false");
    }}
>
    <IconButton
        label="Pin item"
        pressed={pinned}
        onclick={() => (pinned = !pinned)}
    >
        <span aria-hidden="true">📌</span>
    </IconButton>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Close" })).toBeDisabled();
    }}
>
    <IconButton
        label="Close"
        disabled><span aria-hidden="true">×</span></IconButton
    >
</Story>
