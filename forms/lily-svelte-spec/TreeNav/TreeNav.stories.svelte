<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TreeNav from "./TreeNav.svelte";
    import TreeList from "../TreeList/TreeList.svelte";
    import TreeListItem from "../TreeListItem/TreeListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/TreeNav", component: TreeNav });
</script>

<script lang="ts">
    let expanded = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const nav = canvas.getByRole("navigation", { name: "Documentation" });
        await expect(nav).toContainElement(canvas.getByRole("tree", { name: "Chapters" }));
        const branch = canvas.getByRole("treeitem", { name: "Guides" });
        branch.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(branch).toHaveAttribute("aria-expanded", "true");
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("treeitem", { name: "Setup" })).toHaveFocus();
        await userEvent.keyboard("{End}");
        await expect(canvas.getByRole("treeitem", { name: "Reference" })).toHaveFocus();
    }}
>
    <TreeNav label="Documentation">
        <TreeList label="Chapters">
            <TreeListItem
                label="Guides"
                bind:expanded
            >
                Guides
                {#if expanded}
                    <TreeList label="Guides">
                        <TreeListItem>Setup</TreeListItem>
                        <TreeListItem>Deployment</TreeListItem>
                    </TreeList>
                {/if}
            </TreeListItem>
            <TreeListItem>Reference</TreeListItem>
        </TreeList>
    </TreeNav>
</Story>
