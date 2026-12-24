<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import MenuItem from "../MenuItem/MenuItem.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Menu from "./Menu.svelte";

    const { Story } = defineMeta({
        title: "Headless/Menu",
        component: Menu,
    });
</script>

<script lang="ts">
    let visible = $state(false);
    let available = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("menuitem", { name: "Undo" });
        const second = canvas.getByRole("menuitem", { name: "Redo" });
        const last = canvas.getByRole("menuitem", { name: "Select all" });
        await expect(first).toHaveAttribute("tabindex", "0");
        first.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(second).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect(first).toHaveFocus();
        const toggle = canvas.getByRole("checkbox", { name: "Include Undo" });
        await userEvent.click(toggle);
        await waitFor(() => expect(second).toHaveAttribute("tabindex", "0"));
        await expect(last).toHaveAttribute("tabindex", "-1");
        await expect(toggle).toHaveFocus();
        await userEvent.click(toggle);
        await expect(canvas.getByRole("menuitem", { name: "Undo" })).toHaveAttribute(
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
            /> Include Undo</label
        >
        <Menu label="Edit">
            {#if available}<MenuItem>Undo</MenuItem>{/if}
            <MenuItem>Redo</MenuItem>
            <MenuItem>Select all</MenuItem>
        </Menu>
    </div>
</Story>

<Story
    name="Reveal actions"
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
        await userEvent.tab();
        await expect(canvas.getByRole("menuitem", { name: "Copy" })).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("menuitem", { name: "Select all" })).toHaveFocus();
    }}
>
    <div>
        <button
            type="button"
            aria-expanded={visible}
            onclick={() => (visible = !visible)}>Actions</button
        >
        <div hidden={!visible}>
            <Menu label="Edit">
                <MenuItem aria-disabled="true">Cut</MenuItem>
                <MenuItem>Copy</MenuItem>
                <MenuItem>Select all</MenuItem>
            </Menu>
        </div>
    </div>
</Story>
