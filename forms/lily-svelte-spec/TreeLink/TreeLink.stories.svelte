<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TreeLink from "./TreeLink.svelte";
    const { Story } = defineMeta({ title: "Headless/TreeLink", component: TreeLink });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("link", { name: "Installation guide" });
        await expect(first).toHaveAttribute("href", "#installation");
        first.focus();
        await userEvent.tab();
        await expect(canvas.getByRole("link", { name: "Configuration" })).toHaveFocus();
    }}
>
    <TreeLink
        href="#installation"
        label="Installation guide">Installation</TreeLink
    >
    <TreeLink href="#configuration">Configuration</TreeLink>
</Story>
