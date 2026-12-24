<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Drawer from "./Drawer.svelte";

    const { Story } = defineMeta({
        title: "Headless/Drawer",
        component: Drawer,
    });
</script>

<script lang="ts">
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Drawer" }}
>
    <p>Panel content</p>
</Story>

<Story
    name="Return focus"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Show filters" });
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        const dialog = canvas.getByRole("dialog", { name: "Search filters" });
        await expect(dialog).toBeVisible();
        await expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(canvas.queryByRole("dialog")).toBeNull();
    }}
>
    <button
        type="button"
        onclick={() => (open = true)}>Show filters</button
    >
    <Drawer
        label="Search filters"
        bind:open
        ><label><input type="checkbox" /> In stock</label><button
            type="button"
            onclick={() => (open = false)}>Apply filters</button
        ></Drawer
    >
</Story>
