<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FiveFaceRatingView from "./FiveFaceRatingView.svelte";
    import FiveFaceRatingRadioGroup from "../FiveFaceRatingRadioGroup/FiveFaceRatingRadioGroup.svelte";
    import FiveFaceRatingRadioInput from "../FiveFaceRatingRadioInput/FiveFaceRatingRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/FiveFaceRatingView",
        component: FiveFaceRatingView,
    });
</script>

<script lang="ts">
    const labels = ["Very poor", "Poor", "Fair", "Good", "Excellent"];
    let rating = $state(3);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("img", { name: "Service rating: Fair" })).toHaveTextContent(
            "Fair",
        );
        await userEvent.click(canvas.getByRole("radio", { name: "Excellent" }));
        const result = canvas.getByRole("img", { name: "Service rating: Excellent" });
        await expect(result).toHaveAttribute("data-value", "5");
        await expect(result).toHaveTextContent("Excellent");
    }}
>
    <FiveFaceRatingRadioGroup>
        <legend>Rate the service</legend>
        {#each labels as text, index}
            <label>
                <FiveFaceRatingRadioInput
                    name="service"
                    value={String(index + 1)}
                    checked={rating === index + 1}
                    onchange={() => (rating = index + 1)}
                />
                {text}
            </label>
        {/each}
    </FiveFaceRatingRadioGroup>
    <FiveFaceRatingView
        value={rating}
        {labels}
        label={`Service rating: ${labels[rating - 1]}`}
    />
</Story>
