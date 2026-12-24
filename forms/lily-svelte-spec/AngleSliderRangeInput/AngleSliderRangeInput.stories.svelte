<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AngleSliderRangeInput from "./AngleSliderRangeInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/AngleSliderRangeInput",
        component: AngleSliderRangeInput,
    });
</script>

<script lang="ts">
    let limit = $state(360);
    let value = $state(45);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Rotation");
        await userEvent.click(canvas.getByRole("button", { name: "Set to 90°" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("90°");
        await userEvent.click(canvas.getByRole("button", { name: "Limit to 60°" }));
        await expect(field).toHaveValue("60");
        await expect(field).toHaveAttribute("aria-valuemax", "60");
        await expect(field).toHaveAttribute("aria-valuetext", "60°");
        await expect(canvas.getByRole("status")).toHaveTextContent("60°");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("45°"));
        await expect(field).toHaveValue("45");
        await expect(field).toHaveAttribute("aria-valuetext", "45°");
    }}
>
    <form>
        <label
            >Rotation<AngleSliderRangeInput
                max={limit}
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value}°</p>
        <button
            type="button"
            onclick={() => (value = 90)}>Set to 90°</button
        >
        <button
            type="button"
            onclick={() => (limit = 60)}>Limit to 60°</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Rotation", disabled: true, value: 45 }}
/>
