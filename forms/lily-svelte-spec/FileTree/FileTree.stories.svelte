<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FileTree from "./FileTree.svelte";

    const { Story } = defineMeta({
        title: "Headless/FileTree",
        component: FileTree,
    });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const [folder, file, readme] = canvas.getAllByRole("treeitem");
        folder.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(file).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
        await expect(folder).toHaveAttribute("aria-expanded", "false");
        await userEvent.keyboard("{ArrowDown}");
        await expect(readme).toHaveFocus();
        await expect(readme).toHaveAttribute("tabindex", "0");
        await expect(file).toHaveAttribute("tabindex", "-1");
        await userEvent.keyboard("s{ArrowRight}");
        await expect(folder).toHaveFocus();
        await expect(folder).toHaveAttribute("aria-expanded", "true");
    }}
>
    <FileTree label="Files"
        ><li
            role="treeitem"
            aria-selected="false"
            aria-expanded="true"
        >
            src
            <ul role="group">
                <li
                    role="treeitem"
                    aria-selected="false"
                >
                    app.ts
                </li>
            </ul>
        </li>
        <li
            role="treeitem"
            aria-selected="false"
        >
            readme.md
        </li></FileTree
    >
</Story>
