<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import Menu from "../Menu/Menu.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MenuItem from "./MenuItem.svelte";

    const { Story } = defineMeta({
        title: "Headless/MenuItem",
        component: MenuItem,
    });
</script>

<script lang="ts">
    let result = $state("No action");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const unavailable = canvas.getByRole("menuitem", { name: "Paste" });
        await expect(unavailable).toHaveAttribute("aria-disabled", "true");
        unavailable.focus();
        await userEvent.keyboard("{Enter}[Space]");
        await expect(canvas.getByRole("status")).toHaveTextContent("No action");
        const copy = canvas.getByRole("menuitem", { name: "Copy" });
        copy.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("menuitem", { name: "Select all" })).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Selected all");
    }}
>
    <Menu label="Edit">
        <MenuItem onclick={() => (result = "Copied")}>Copy</MenuItem>
        <MenuItem
            aria-disabled="true"
            onclick={() => (result = "Pasted")}
            onkeydown={(event) => {
                if (event.key === "Enter") result = "Pasted";
            }}><span>Paste</span></MenuItem
        >
        <MenuItem onclick={() => (result = "Selected all")}>Select all</MenuItem>
    </Menu>
    <p role="status">{result}</p>
</Story>
