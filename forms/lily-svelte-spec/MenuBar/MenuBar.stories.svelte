<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import MenuBarButton from "../MenuBarButton/MenuBarButton.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MenuBar from "./MenuBar.svelte";

    const { Story } = defineMeta({
        title: "Headless/MenuBar",
        component: MenuBar,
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
        const first = canvas.getByRole("menuitem", { name: "File" });
        const second = canvas.getByRole("menuitem", { name: "Edit" });
        const last = canvas.getByRole("menuitem", { name: "View" });
        await expect(first).toHaveAttribute("tabindex", "0");
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect(first).toHaveFocus();
        const toggle = canvas.getByRole("checkbox", { name: "Include File" });
        await userEvent.click(toggle);
        await waitFor(() => expect(second).toHaveAttribute("tabindex", "0"));
        await expect(last).toHaveAttribute("tabindex", "-1");
        await expect(toggle).toHaveFocus();
        await userEvent.click(toggle);
        await expect(canvas.getByRole("menuitem", { name: "File" })).toHaveAttribute(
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
            /> Include File</label
        >
        <MenuBar label="Main menu">
            {#if available}<MenuBarButton>File</MenuBarButton>{/if}
            <MenuBarButton>Edit</MenuBarButton>
            <MenuBarButton>View</MenuBarButton>
        </MenuBar>
    </div>
</Story>
