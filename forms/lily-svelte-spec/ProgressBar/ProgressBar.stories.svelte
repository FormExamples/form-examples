<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ProgressBar from "./ProgressBar.svelte";
    const { Story } = defineMeta({ title: "Headless/ProgressBar", component: ProgressBar });
</script>

<script lang="ts">
    let completed = $state(2);
    const total = 5;
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const progress = canvas.getByRole("progressbar", { name: "Files uploaded" });
        await expect(progress).toHaveAttribute("aria-valuemax", "5");
        await userEvent.click(canvas.getByRole("button"));
        await expect(progress).toHaveAttribute("aria-valuenow", "3");
        await expect(progress).toHaveAttribute("aria-valuetext", "3 of 5 files");
    }}
>
    <ProgressBar
        label="Files uploaded"
        value={completed}
        max={total}
        aria-valuetext={`${completed} of ${total} files`}
    />
    <button
        type="button"
        onclick={() => (completed += 1)}
        disabled={completed >= total}>Finish file</button
    >
</Story>
