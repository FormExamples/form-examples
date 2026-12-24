<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FiveStarRatingRadioInput from "./FiveStarRatingRadioInput.svelte";

    import FiveStarRatingRadioGroup from "../FiveStarRatingRadioGroup/FiveStarRatingRadioGroup.svelte";
    const { Story } = defineMeta({
        title: "Headless/FiveStarRatingRadioInput",
        component: FiveStarRatingRadioInput,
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
        const initial = canvas.getByRole("radio", { name: "3 stars" });
        const other = canvas.getByRole("radio", { name: "1 star" });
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
        <FiveStarRatingRadioGroup>
            <legend>Rate the workshop</legend>
            {#each options as option (option.value)}
                <label>
                    <FiveStarRatingRadioInput
                        name="rating"
                        value={option.value}
                        checked={option.value === "3"}
                    />
                    {option.label}
                </label>
            {/each}
        </FiveStarRatingRadioGroup>
        <button type="reset">Reset</button>
    </form>
</Story>
