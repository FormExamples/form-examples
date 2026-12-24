<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FiveStarRatingRadioGroup from "./FiveStarRatingRadioGroup.svelte";
    import FiveStarRatingRadioInput from "../FiveStarRatingRadioInput/FiveStarRatingRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/FiveStarRatingRadioGroup",
        component: FiveStarRatingRadioGroup,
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
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Rate the workshop" });
        await expect(group).toBeInTheDocument();
        const first = canvas.getByRole("radio", { name: "1 star" });
        const second = canvas.getByRole("radio", { name: "2 stars" });
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await expect(second).toBeChecked();
        await expect(first).not.toBeChecked();
    }}
>
    <FiveStarRatingRadioGroup>
        <legend>Rate the workshop</legend>
        {#each options as option (option.value)}
            <label>
                <FiveStarRatingRadioInput
                    name="rating"
                    value={option.value}
                    checked={option.value === options[0].value}
                />
                {option.label}
            </label>
        {/each}
    </FiveStarRatingRadioGroup>
</Story>
