<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TourList from "./TourList.svelte";

    import TourListItem from "../TourListItem/TourListItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/TourList",
        component: TourList,
    });
</script>

<script lang="ts">
    let active = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        canvas.getByRole("button", { name: "End walkthrough" }).focus();
        await userEvent.keyboard("{Escape}");
        await expect(canvas.queryByRole("list")).toBeNull();
        await userEvent.click(canvas.getByRole("button", { name: "Show steps" }));
        await expect(canvas.getByRole("list")).toHaveAccessibleName("Getting started");
    }}
>
    <button
        type="button"
        onclick={() => (active = true)}>Show steps</button
    >
    <TourList
        label="Getting started"
        bind:active
    >
        <TourListItem
            label="Explore"
            current
        >
            <button
                type="button"
                onclick={() => (active = false)}>End walkthrough</button
            >
        </TourListItem>
    </TourList>
</Story>
