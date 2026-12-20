<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TourListItem from "./TourListItem.svelte";

    import TourList from "../TourList/TourList.svelte";
    const { Story } = defineMeta({
        title: "Headless/TourListItem",
        component: TourListItem,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("listitem")).toHaveAccessibleName("Review (1 of 2)");
        await expect(canvas.getByText("Choose how to pay.")).not.toBeVisible();
    }}
>
    <TourList
        label="Payment steps"
        active
    >
        <TourListItem
            label="Review"
            current
            stepNumber={1}
            totalSteps={2}
            stepTemplate={"{label} ({step} of {total})"}
        >
            <p>Review your booking.</p>
        </TourListItem>
        <TourListItem label="Pay"><p>Choose how to pay.</p></TourListItem>
    </TourList>
</Story>
