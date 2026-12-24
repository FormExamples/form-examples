<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TreeList from "../TreeList/TreeList.svelte";
    import TreeListItem from "./TreeListItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/TreeListItem",
        component: TreeListItem,
    });
</script>

<script lang="ts">
    let open = $state(false);
    let openedDraft = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const branch = canvas.getByRole("treeitem", { name: "Documents" });
        branch.focus();
        await userEvent.keyboard("{ArrowRight}{ArrowRight}");
        await expect(canvas.getByRole("treeitem", { name: "Notes" })).toHaveFocus();
        await userEvent.click(canvas.getByRole("treeitem", { name: "Draft" }));
        await expect(canvas.queryByText("Draft opened")).toBeNull();
        canvas.getByRole("treeitem", { name: "Notes" }).focus();
        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
        await expect(branch).toHaveFocus();
        await expect(branch).toHaveAttribute("aria-expanded", "false");
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("treeitem", { name: "Photos" })).toHaveFocus();
    }}
>
    <TreeList
        label="Files"
        dir="ltr"
    >
        <TreeListItem
            label="Documents"
            bind:expanded={open}
        >
            Documents
            {#if open}
                <TreeList label="Documents">
                    <TreeListItem hidden>Archived</TreeListItem>
                    <TreeListItem
                        aria-disabled="true"
                        onclick={() => (openedDraft = true)}>Draft</TreeListItem
                    >
                    <TreeListItem>Notes</TreeListItem>
                </TreeList>
            {/if}
        </TreeListItem>
        <TreeListItem>Photos</TreeListItem>
    </TreeList>
    {#if openedDraft}<p>Draft opened</p>{/if}
</Story>
