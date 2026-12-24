<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FiveStarRatingView from "./FiveStarRatingView.svelte";
    import FiveStarRatingRadioGroup from "../FiveStarRatingRadioGroup/FiveStarRatingRadioGroup.svelte";
    import FiveStarRatingRadioInput from "../FiveStarRatingRadioInput/FiveStarRatingRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/FiveStarRatingView",
        component: FiveStarRatingView,
    });
</script>

<script lang="ts">
    const options = [
        { value: "1", label: "1 star" },
        { value: "2", label: "2 stars" },
        { value: "3", label: "3 stars" },
        { value: "4", label: "4 stars" },
        { value: "5", label: "5 stars" },
    ];
    let selection = $state<(typeof options)[number]>();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("radio", { name: "4 stars" }));
        await expect(canvas.getByRole("img", { name: "4 out of 5 stars" })).toHaveAttribute(
            "data-value",
            "4",
        );
    }}
>
    <FiveStarRatingRadioGroup>
        <legend>Rate the workshop</legend>
        {#each options as option (option.value)}
            <label>
                <FiveStarRatingRadioInput
                    name="rating"
                    value={option.value}
                    checked={selection?.value === option.value}
                    onchange={() => (selection = option)}
                />
                {option.label}
            </label>
        {/each}
    </FiveStarRatingRadioGroup>
    <div role="status">
        {#if selection}<FiveStarRatingView
                value={Number(selection.value)}
                label={`${selection.value} out of 5 stars`}
            />
        {/if}
    </div>
</Story>
