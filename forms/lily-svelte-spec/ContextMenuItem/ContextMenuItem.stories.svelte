<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import ContextMenu from "../ContextMenu/ContextMenu.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ContextMenuItem from "./ContextMenuItem.svelte";

    const { Story } = defineMeta({
        title: "Headless/ContextMenuItem",
        component: ContextMenuItem,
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
    <ContextMenu
        label="Edit"
        open
    >
        <ContextMenuItem onclick={() => (result = "Copied")}>Copy</ContextMenuItem>
        <ContextMenuItem
            aria-disabled="true"
            onclick={() => (result = "Pasted")}
            onkeydown={(event) => {
                if (event.key === "Enter") result = "Pasted";
            }}><span>Paste</span></ContextMenuItem
        >
        <ContextMenuItem onclick={() => (result = "Selected all")}>Select all</ContextMenuItem>
    </ContextMenu>
    <p role="status">{result}</p>
</Story>
