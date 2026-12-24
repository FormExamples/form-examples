<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Splitter from "./Splitter.svelte";

    const { Story } = defineMeta({
        title: "Headless/Splitter",
        component: Splitter,
    });
</script>

<script lang="ts">
    let locked = $state(true);
    let width = $state(40);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const handle = canvas.getByRole("separator", { name: "Resize sidebar" });
        handle.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(handle).toHaveAttribute("aria-valuenow", "42");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "20");
        await userEvent.keyboard("{Enter}");
        await expect(handle).toHaveAttribute("aria-valuenow", "42");
        await expect(handle).toHaveFocus();
    }}
>
    <Splitter
        label="Resize sidebar"
        value={40}
        min={20}
        max={80}
        step={2}
    />
</Story>

<!-- A resizable sidebar in CSS pixels (recipes/splitter/static-and-resizable-split.html): the app copies the value to
     --split-start on the layout through the CSSOM. For a split that never moves, use the recipe's static split. -->
<Story
    name="Resizable sidebar"
    args={{ label: "Resize the roadmap sections", unitSize: 1, min: 208, max: 480, value: 256 }}
/>

<Story
    name="Locked and limited resizing"
    asChild
    play={async ({ canvas, userEvent }) => {
        const handle = canvas.getByRole("separator", { name: "Sidebar width" });
        handle.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(handle).toHaveAttribute("aria-valuenow", "40");
        await userEvent.click(canvas.getByRole("checkbox"));
        handle.focus();
        await userEvent.keyboard("{End}");
        await expect(handle).toHaveAttribute("aria-valuenow", "40");
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("status")).toHaveTextContent("41%");
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={locked}
        /> Lock width</label
    >
    <Splitter
        label="Sidebar width"
        bind:value={width}
        aria-disabled={locked}
        onkeydown={(event) => {
            if (event.key === "End") event.preventDefault();
        }}
    />
    <output>{width}%</output>
</Story>
