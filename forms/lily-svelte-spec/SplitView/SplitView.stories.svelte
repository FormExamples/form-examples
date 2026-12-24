<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SplitView from "./SplitView.svelte";

    import Splitter from "../Splitter/Splitter.svelte";
    const { Story } = defineMeta({
        title: "Headless/SplitView",
        component: SplitView,
    });
</script>

<script lang="ts">
    let show = $state(false);
    let percent = $state(40);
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

<Story
    name="Conditional divider"
    asChild
    play={async ({ canvas, userEvent }) => {
        const toggle = canvas.getByRole("checkbox");
        await userEvent.click(toggle);
        const handle = canvas.getByRole("separator", { name: "Folder width" });
        handle.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("status")).toHaveTextContent("45%");
        await userEvent.click(toggle);
        await expect(canvas.queryByRole("separator")).toBeNull();
        await userEvent.click(toggle);
        await expect(canvas.getByRole("separator")).toHaveAttribute("aria-valuenow", "45");
        await userEvent.click(canvas.getByRole("button", { name: "Reset width" }));
        await expect(canvas.getByRole("separator")).toHaveAttribute("aria-valuenow", "40");
        await expect(canvas.getByRole("group", { name: "File browser" })).toHaveAttribute(
            "data-split-percent",
            "40",
        );
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={show}
        /> Allow resizing</label
    >
    <SplitView
        label="File browser"
        orientation="vertical"
        bind:splitPercent={percent}
    >
        {#snippet primary()}Folders{/snippet}
        {#snippet divider()}
            {#if show}<Splitter
                    label="Folder width"
                    step={5}
                    value={percent}
                />{/if}
        {/snippet}
        {#snippet secondary()}Files{/snippet}
    </SplitView>
    <output>{percent}%</output>
    <button
        type="button"
        onclick={() => (percent = 40)}>Reset width</button
    >
</Story>
