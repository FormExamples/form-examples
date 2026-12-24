<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ShowMore from "./ShowMore.svelte";
    const { Story } = defineMeta({ title: "Headless/ShowMore", component: ShowMore });
</script>

<script lang="ts">
    let expanded = $state(false);
    let locked = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button");
        await expect(button).toHaveAttribute("aria-disabled", "true");
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-expanded", "false");
        await userEvent.click(canvas.getByRole("checkbox"));
        button.focus();
        await userEvent.keyboard("{Enter}");
        await expect(button).toHaveAccessibleName("Show less");
        await expect(button).toHaveAttribute("aria-expanded", "true");
        await userEvent.keyboard(" ");
        await expect(button).toHaveAttribute("aria-expanded", "false");
        await expect(button).toHaveFocus();
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={locked}
        /> Lock preview</label
    >
    <ShowMore
        moreLabel="Show full description"
        lessLabel="Show less"
        bind:expanded
        aria-disabled={locked}
    >
        <p>
            The route follows a canal past the old mill before crossing the footbridge to the
            station.
        </p>
    </ShowMore>
</Story>

<Story
    name="Cancelled click"
    asChild
    play={async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("button");
        await userEvent.click(control);
        await expect(control).toHaveAttribute("aria-expanded", "false");
    }}
>
    <ShowMore
        moreLabel="Read more"
        lessLabel="Read less"
        onclickcapture={(event) => event.preventDefault()}>Route information</ShowMore
    >
</Story>
