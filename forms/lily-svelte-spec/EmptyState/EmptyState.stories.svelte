<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import EmptyState from "./EmptyState.svelte";
    const { Story } = defineMeta({ title: "Headless/EmptyState", component: EmptyState });
</script>

<script lang="ts">
    let filtered = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("group", { name: "Search results" })).toBeInTheDocument();
        await userEvent.click(canvas.getByRole("button", { name: "Clear filters" }));
        await expect(canvas.getByText("All items")).toBeInTheDocument();
    }}
>
    {#if filtered}<EmptyState label="Search results"
            ><p>No items match these filters.</p>
            <button
                type="button"
                onclick={() => (filtered = false)}>Clear filters</button
            ></EmptyState
        >{:else}<p>All items</p>{/if}
</Story>
