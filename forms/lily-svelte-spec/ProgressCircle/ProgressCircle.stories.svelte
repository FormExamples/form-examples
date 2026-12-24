<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ProgressCircle from "./ProgressCircle.svelte";
    const { Story } = defineMeta({ title: "Headless/ProgressCircle", component: ProgressCircle });
</script>

<script lang="ts">
    let step = $state(2);
    let total = $state(4);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const progress = canvas.getByRole("progressbar", { name: "Steps complete" });
        await expect(progress).toHaveTextContent("2 / 4");
        await userEvent.click(canvas.getByRole("button"));
        await expect(progress).toHaveAttribute("aria-valuemax", "5");
        await expect(progress).toHaveAttribute("aria-valuetext", "2 of 5 steps");
        await expect(progress).toHaveTextContent("2 / 5");
    }}
>
    <ProgressCircle
        label="Steps complete"
        value={step}
        max={total}
        aria-valuetext={`${step} of ${total} steps`}>{step} / {total}</ProgressCircle
    >
    <button
        type="button"
        onclick={() => (total += 1)}>Add step</button
    >
</Story>
