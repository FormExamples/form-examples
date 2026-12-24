<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect, waitFor } from "storybook/test";
    import NumericRatingScalePicker from "./NumericRatingScalePicker.svelte";
    const { Story } = defineMeta({
        title: "Headless/NumericRatingScalePicker",
        component: NumericRatingScalePicker,
    });
</script>

<script lang="ts">
    let rating = $state("2");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
>
    <NumericRatingScalePicker
        label="How bad is the pain right now?"
        minLabel="0: no pain"
        maxLabel="10: worst pain imaginable"
        name="pain"
    />
</Story>

<Story
    name="Reset a separate form"
    asChild
    play={async ({ canvas, userEvent }) => {
        const original = canvas.getByRole("radio", { name: "2" });
        const reset = canvas.getByRole("button");
        await userEvent.click(reset);
        await expect(original).toBeChecked();
        await userEvent.click(canvas.getByRole("radio", { name: "0" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("0");
        await expect(canvas.getByRole("radio", { name: "0" })).toBeChecked();
        await userEvent.click(reset);
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("2"));
        await expect(original).toBeChecked();
    }}
>
    <form id="rating-survey"><button type="reset">Reset</button></form>
    <NumericRatingScalePicker
        label="Rate your experience"
        form="rating-survey"
        min={0}
        max={5}
        bind:value={rating}
        required
    />
    <output>{rating}</output>
</Story>
