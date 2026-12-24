<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import MenuItem from "../MenuItem/MenuItem.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Menu from "../Menu/Menu.svelte";
    import SplitButton from "./SplitButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/SplitButton",
        component: SplitButton,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "More save options" });
        await userEvent.click(trigger);
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
        await userEvent.click(canvas.getByRole("menuitem", { name: "Save as draft" }));
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await userEvent.click(canvas.getByRole("menuitem", { name: "Save and close" }));
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        await expect(trigger).toHaveFocus();
    }}
>
    <SplitButton
        label="Save options"
        primaryLabel="Save"
        menuLabel="More save options"
    >
        <Menu label="Save options">
            <MenuItem aria-disabled="true">Save as draft</MenuItem>
            <MenuItem>Save and close</MenuItem>
        </Menu>
    </SplitButton>
</Story>
