<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Sparkline from "./Sparkline.svelte";
    const { Story } = defineMeta({ title: "Headless/Sparkline", component: Sparkline });
</script>

<script lang="ts">
    let includeFriday = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const checkbox = canvas.getByRole("checkbox");
        await userEvent.click(checkbox);
        await expect(canvas.queryByRole("img")).toBeNull();
        await expect(canvas.getByText("Two readings are needed to show a trend.")).toBeVisible();
        await userEvent.click(checkbox);
        await expect(canvas.getByRole("img", { name: "Visits rose from 12 to 20" })).toBeVisible();
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={includeFriday}
        /> Include Friday</label
    >
    <Sparkline
        label="Visits rose from 12 to 20"
        pointCount={includeFriday ? 2 : 1}
        minimumPoints={2}
        insufficientLabel="Two readings are needed to show a trend."
    >
        <svg
            width="80"
            height="20"
            viewBox="0 0 80 20"
            aria-hidden="true"
            ><path
                d="M2 16L78 4"
                stroke="currentColor"
                stroke-width="2"
            /></svg
        >
    </Sparkline>
</Story>
