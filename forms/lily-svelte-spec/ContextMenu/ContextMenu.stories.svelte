<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import MenuItem from "../MenuItem/MenuItem.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ContextMenu from "./ContextMenu.svelte";

    const { Story } = defineMeta({
        title: "Headless/ContextMenu",
        component: ContextMenu,
    });
</script>

<script lang="ts">
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button");
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(canvas.getByRole("menuitem", { name: "Rename" })).toHaveFocus());
        await userEvent.keyboard("d");
        await expect(canvas.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveFocus());
    }}
>
    <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onclick={() => (open = true)}
        oncontextmenu={(event) => {
            event.preventDefault();
            open = true;
        }}>File actions</button
    >
    <ContextMenu
        label="File actions"
        bind:open
    >
        <MenuItem>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
    </ContextMenu>
</Story>
