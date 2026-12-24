<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FiveFaceRatingRadioGroup from "./FiveFaceRatingRadioGroup.svelte";
    import FiveFaceRatingRadioInput from "../FiveFaceRatingRadioInput/FiveFaceRatingRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/FiveFaceRatingRadioGroup",
        component: FiveFaceRatingRadioGroup,
    });
</script>

<script lang="ts">
    const options = [
        { value: "1", label: "Very unhappy" },
        { value: "2", label: "Unhappy" },
        { value: "3", label: "Neutral" },
        { value: "4", label: "Happy" },
        { value: "5", label: "Very happy" },
    ];
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "How was your visit?" });
        await expect(group).toBeInTheDocument();
        const first = canvas.getByRole("radio", { name: "Very unhappy" });
        const second = canvas.getByRole("radio", { name: "Unhappy" });
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await expect(second).toBeChecked();
        await expect(first).not.toBeChecked();
    }}
>
    <FiveFaceRatingRadioGroup>
        <legend>How was your visit?</legend>
        {#each options as option (option.value)}
            <label>
                <FiveFaceRatingRadioInput
                    name="visit"
                    value={option.value}
                    checked={option.value === options[0].value}
                />
                {option.label}
            </label>
        {/each}
    </FiveFaceRatingRadioGroup>
</Story>
