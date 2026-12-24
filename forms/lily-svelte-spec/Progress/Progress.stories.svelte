<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Progress from "./Progress.svelte";
    const { Story } = defineMeta({ title: "Headless/Progress", component: Progress });
</script>

<script lang="ts">
    let known = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const copy = canvas.getByRole("progressbar");
        const known = canvas.getByRole("checkbox");
        await expect(copy).toHaveProperty("position", 0.4);
        await userEvent.click(known);
        await expect(copy).not.toHaveAttribute("value");
        await expect(copy).toHaveProperty("position", -1);
        await userEvent.click(known);
        await expect(copy).toHaveProperty("value", 2);
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={known}
        /> Total known</label
    >
    <Progress
        label="Files copied"
        value={known ? 2 : undefined}
        max={5}
    />
</Story>
