<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TreeMenu from "./TreeMenu.svelte";
    const { Story } = defineMeta({
        title: "Headless/TreeMenu",
        component: TreeMenu,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("treeitem", { name: "Overview" });
        first.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("treeitem", { name: "Settings" })).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect(first).toHaveFocus();
    }}
>
    <TreeMenu label="Sections">
        <li
            role="treeitem"
            tabindex="0"
        >
            Overview
        </li>
        <li
            role="treeitem"
            tabindex="-1"
            aria-disabled="true"
        >
            Reports
        </li>
        <li
            role="treeitem"
            tabindex="-1"
        >
            Settings
        </li>
    </TreeMenu>
</Story>
