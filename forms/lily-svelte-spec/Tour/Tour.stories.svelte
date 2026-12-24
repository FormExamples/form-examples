<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Tour from "./Tour.svelte";

    import TourList from "../TourList/TourList.svelte";
    import TourListItem from "../TourListItem/TourListItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/Tour",
        component: Tour,
    });
</script>

<script lang="ts">
    let active = $state(false);
    let editing = $state(true);
    let opener: HTMLButtonElement;
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Start tour" });
        await userEvent.click(trigger);
        const input = canvas.getByRole("textbox");
        input.focus();
        await userEvent.keyboard("{Escape}");
        await expect(input).toHaveAttribute("readonly");
        await expect(canvas.getByRole("list")).toBeVisible();
        await userEvent.keyboard("{Escape}");
        await expect(canvas.queryByRole("dialog")).toBeNull();
        await expect(trigger).toHaveFocus();
    }}
>
    <button
        type="button"
        bind:this={opener}
        onclick={() => {
            active = true;
            editing = true;
        }}>Start tour</button
    >
    <Tour
        label="Welcome"
        bind:active
        onkeydown={(event) => {
            if (
                event.key !== "Escape" ||
                event.defaultPrevented ||
                event.isComposing ||
                event.repeat
            )
                return;
            if (editing) {
                event.preventDefault();
                editing = false;
            } else opener.focus();
        }}
    >
        <TourList
            label="First steps"
            active
        >
            <TourListItem
                label="Display name"
                current
            >
                <label
                    >Display name<input
                        type="text"
                        readonly={!editing}
                    /></label
                >
            </TourListItem>
        </TourList>
        <button
            type="button"
            onclick={() => {
                active = false;
                opener.focus();
            }}>Finish</button
        >
    </Tour>
</Story>
