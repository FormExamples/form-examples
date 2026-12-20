<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import MenuBar from "../MenuBar/MenuBar.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MenuBarButton from "./MenuBarButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/MenuBarButton",
        component: MenuBarButton,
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
        const action = canvas.getByRole("menuitem", { name: "Export" });
        await expect(action).toHaveAttribute("aria-disabled", "true");
        await expect(action).toHaveAttribute("tabindex", "-1");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Allow Export" }));
        await expect(action).toHaveAttribute("tabindex", "0");
        action.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Exported");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={allowed}
            /> Allow Export</label
        >
        <MenuBar label="Actions">
            <MenuBarButton
                aria-disabled={!allowed}
                onclick={() => (done = true)}>Export</MenuBarButton
            >
        </MenuBar>
        <output>{done ? "Exported" : ""}</output>
    </div>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("menuitem", { name: "Export" })).toBeDisabled();
    }}
>
    <MenuBar label="Actions">
        <MenuBarButton disabled>Export</MenuBarButton>
    </MenuBar>
</Story>
