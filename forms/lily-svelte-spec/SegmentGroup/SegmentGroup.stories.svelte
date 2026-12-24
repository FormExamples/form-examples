<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import SegmentGroupItem from "../SegmentGroupItem/SegmentGroupItem.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SegmentGroup from "./SegmentGroup.svelte";

    const { Story } = defineMeta({
        title: "Headless/SegmentGroup",
        component: SegmentGroup,
    });
</script>

<script lang="ts">
    let daily = $state(true);
    let current = $state("Day");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const day = canvas.getByRole("radio", { name: "Day" });
        const week = canvas.getByRole("radio", { name: "Week" });
        await expect(day).toHaveAttribute("tabindex", "0");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Allow daily view" }));
        await expect(day).toBeDisabled();
        await expect(day).toBeChecked();
        await expect(week).toHaveAttribute("tabindex", "0");
        week.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("radio", { name: "Month" })).toBeChecked();
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={daily}
            /> Allow daily view</label
        >
        <SegmentGroup label="View">
            {#each ["Day", "Week", "Month"] as view (view)}
                <SegmentGroupItem
                    checked={current === view}
                    disabled={view === "Day" && !daily}
                    onclick={() => (current = view)}>{view}</SegmentGroupItem
                >
            {/each}
        </SegmentGroup>
    </div>
</Story>
