<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Badge from "./Badge.svelte";
    const { Story } = defineMeta({ title: "Headless/Badge", component: Badge });
</script>

<script lang="ts">
    let unread = $state(3);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const count = canvas.getByRole("status");
        await expect(count).toHaveTextContent("3 unread messages");
        await userEvent.click(canvas.getByRole("button", { name: "Mark all as read" }));
        await expect(count).toHaveTextContent("0 unread messages");
    }}
>
    <Badge live>{unread} unread messages</Badge>
    <button
        type="button"
        onclick={() => (unread = 0)}>Mark all as read</button
    >
</Story>

<Story
    name="Static count"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("img", { name: "3 unread messages" })).toHaveTextContent("3");
    }}
>
    <Badge label="3 unread messages">3</Badge>
</Story>
