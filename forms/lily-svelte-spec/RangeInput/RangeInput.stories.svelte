<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RangeInput from "./RangeInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/RangeInput",
        component: RangeInput,
    });
</script>

<script lang="ts">
    let limit = $state(100);
    let value = $state(35);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Volume");
        await expect(field).toHaveAccessibleName("Volume");
        await userEvent.click(canvas.getByRole("button", { name: "Set to 75%" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("75%");
        await userEvent.click(canvas.getByRole("button", { name: "Limit to 50%" }));
        await expect(field).toHaveValue("50");
        await expect(field).toHaveAttribute("aria-valuetext", "50%");
        await expect(canvas.getByRole("status")).toHaveTextContent("50%");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("35%"));
        await expect(field).toHaveValue("35");
    }}
>
    <form>
        <label
            >Volume<RangeInput
                max={limit}
                aria-valuetext={value + "%"}
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value}%</p>
        <button
            type="button"
            onclick={() => (value = 75)}>Set to 75%</button
        >
        <button
            type="button"
            onclick={() => (limit = 50)}>Limit to 50%</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Volume", disabled: true, value: 35 }}
/>
