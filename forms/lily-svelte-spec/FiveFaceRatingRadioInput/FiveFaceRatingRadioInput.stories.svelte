<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FiveFaceRatingRadioInput from "./FiveFaceRatingRadioInput.svelte";

    import FiveFaceRatingRadioGroup from "../FiveFaceRatingRadioGroup/FiveFaceRatingRadioGroup.svelte";
    const { Story } = defineMeta({
        title: "Headless/FiveFaceRatingRadioInput",
        component: FiveFaceRatingRadioInput,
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
        const initial = canvas.getByRole("radio", { name: "Neutral" });
        const other = canvas.getByRole("radio", { name: "Very unhappy" });
        await expect(initial).toHaveAttribute("type", "radio");
        await expect(initial).toBeChecked();
        await userEvent.click(other);
        await expect(initial).not.toBeChecked();
        await expect(other).toBeChecked();
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(initial).toBeChecked();
        await expect(other).not.toBeChecked();
    }}
>
    <form>
        <FiveFaceRatingRadioGroup>
            <legend>How was your visit?</legend>
            {#each options as option (option.value)}
                <label>
                    <FiveFaceRatingRadioInput
                        name="visit"
                        value={option.value}
                        checked={option.value === "3"}
                    />
                    {option.label}
                </label>
            {/each}
        </FiveFaceRatingRadioGroup>
        <button type="reset">Reset</button>
    </form>
</Story>
