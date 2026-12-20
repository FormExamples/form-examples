<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SplitView from "./SplitView.svelte";

    const { Story } = defineMeta({
        title: "Headless/SplitView",
        component: SplitView,
    });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const handle = canvas.getByRole("separator", { name: "Editor and preview" });
        const group = canvas.getByRole("group", { name: "Editor and preview" });
        const primary = group.querySelector(".split-view-primary");
        await expect(handle).toHaveAttribute("aria-controls", primary?.id);
        handle.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(handle).toHaveAttribute("aria-valuenow", "41");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "0");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "41");
        await expect(group).toHaveAttribute("data-split-percent", "41");
        await expect(handle).toHaveFocus();
    }}
>
    <SplitView
        label="Editor and preview"
        splitPercent={40}
    >
        {#snippet primary()}Editor{/snippet}
        {#snippet secondary()}Preview{/snippet}
    </SplitView>
</Story>
