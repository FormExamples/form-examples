<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Thinking from "./Thinking.svelte";
    const { Story } = defineMeta({ title: "Headless/Thinking", component: Thinking });
</script>

<script lang="ts">
    let streaming = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const summary = canvas.getByText("Search progress");
        const root = summary.closest("details");
        await expect(root).toHaveAttribute("aria-busy", "true");
        await userEvent.click(summary);
        await expect(root).toHaveAttribute("open");
        await userEvent.click(canvas.getByRole("button", { name: "Finish search" }));
        await expect(root).not.toHaveAttribute("aria-busy");
        await expect(root).toHaveAttribute("open");
    }}
>
    <Thinking
        label="Search progress"
        {streaming}
    >
        <p>{streaming ? "Checking the catalogue." : "Found three titles."}</p>
    </Thinking>
    <button
        type="button"
        onclick={() => (streaming = false)}>Finish search</button
    >
</Story>
