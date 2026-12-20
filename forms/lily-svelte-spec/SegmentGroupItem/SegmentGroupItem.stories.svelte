<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect } from "storybook/test";
    import SegmentGroup from "../SegmentGroup/SegmentGroup.svelte";
    import SegmentGroupItem from "./SegmentGroupItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/SegmentGroupItem",
        component: SegmentGroupItem,
    });
</script>

<script lang="ts">
    let view = $state("Day");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        canvas.getByRole("radio", { name: "Day" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("radio", { name: "Month" })).toBeChecked();
        await expect(canvas.getByRole("status")).toHaveTextContent("Month");
    }}
>
    <SegmentGroup label="Calendar view">
        {#each ["Day", "Week", "Month"] as item (item)}
            <SegmentGroupItem
                checked={view === item}
                value={item}
                disabled={item === "Week"}
                onclick={() => (view = item)}>{item}</SegmentGroupItem
            >
        {/each}
    </SegmentGroup>
    <output>{view}</output>
</Story>

<Story
    name="No selection"
    asChild
    play={async ({ canvas, userEvent }) => {
        const compact = canvas.getByRole("radio", { name: "Compact" });
        await expect(compact).toHaveAttribute("tabindex", "0");
        await userEvent.click(compact);
        await expect(compact).toBeChecked();
    }}
>
    <SegmentGroup label="Row density">
        <SegmentGroupItem value="compact">Compact</SegmentGroupItem>
        <SegmentGroupItem value="regular">Regular</SegmentGroupItem>
    </SegmentGroup>
</Story>

<Story
    name="Unavailable option"
    asChild
    play={async ({ canvas, userEvent }) => {
        const list = canvas.getByRole("radio", { name: "List" });
        list.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("radio", { name: "Map" })).toHaveAttribute(
            "aria-disabled",
            "true",
        );
        await expect(canvas.getByRole("radio", { name: "Grid" })).toHaveFocus();
    }}
>
    <SegmentGroup label="Results">
        <SegmentGroupItem checked>List</SegmentGroupItem>
        <SegmentGroupItem aria-disabled="true">Map</SegmentGroupItem>
        <SegmentGroupItem>Grid</SegmentGroupItem>
    </SegmentGroup>
</Story>
