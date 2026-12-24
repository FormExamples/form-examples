<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import MenuItem from "../MenuItem/MenuItem.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DropdownMenu from "./DropdownMenu.svelte";

    const { Story } = defineMeta({
        title: "Headless/DropdownMenu",
        component: DropdownMenu,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Sort by" });
        trigger.focus();
        await userEvent.keyboard("{ArrowDown}");
        await waitFor(() =>
            expect(canvas.getByRole("menuitemradio", { name: "Date" })).toHaveFocus(),
        );
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("menuitemradio", { name: "Name" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }}
>
    <DropdownMenu label="Sort by">
        <MenuItem
            role="menuitemradio"
            aria-checked="false">Name</MenuItem
        >
        <MenuItem
            role="menuitemradio"
            aria-checked="true">Date</MenuItem
        >
        <MenuItem
            role="menuitemradio"
            aria-checked="false"
            aria-disabled="true">Size</MenuItem
        >
    </DropdownMenu>
</Story>

<Story
    name="Unavailable actions"
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Actions" });
        await userEvent.click(button);
        button.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(button).toHaveAttribute("aria-expanded", "false");
    }}
>
    <DropdownMenu
        label="Actions"
        triggerAttributes={{ "aria-disabled": "true" }}><MenuItem>Edit</MenuItem></DropdownMenu
    >
</Story>
