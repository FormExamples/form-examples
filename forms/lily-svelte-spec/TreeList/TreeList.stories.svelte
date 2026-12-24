<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TreeListItem from "../TreeListItem/TreeListItem.svelte";
    import TreeList from "./TreeList.svelte";

    const { Story } = defineMeta({
        title: "Headless/TreeList",
        component: TreeList,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("treeitem", { name: "Introduction" });
        const last = canvas.getByRole("treeitem", { name: "Index" });
        await expect(first).toHaveAttribute("tabindex", "0");
        first.focus();
        await userEvent.keyboard("{ArrowUp}");
        await expect(last).toHaveFocus();
        await expect(last).toHaveAttribute("tabindex", "0");
        await expect(first).toHaveAttribute("tabindex", "-1");
        await userEvent.keyboard("i");
        await expect(first).toHaveFocus();
    }}
>
    <TreeList label="Guide">
        <TreeListItem>Introduction</TreeListItem>
        <TreeListItem>Examples</TreeListItem>
        <TreeListItem>Index</TreeListItem>
    </TreeList>
</Story>
