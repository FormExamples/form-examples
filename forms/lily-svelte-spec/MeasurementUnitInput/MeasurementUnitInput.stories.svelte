<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MeasurementUnitInput from "./MeasurementUnitInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/MeasurementUnitInput",
        component: MeasurementUnitInput,
    });
</script>

<script lang="ts">
    let value = $state("cm");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Length unit");
        await expect(field).toHaveAttribute("type", "text");
        await userEvent.clear(field);
        await userEvent.type(field, "mm");
        await expect(field).toHaveValue("mm");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("cm"));
        await expect(field).toHaveValue("cm");
    }}
>
    <form>
        <label
            >Length unit<MeasurementUnitInput
                name="unit"
                required
                bind:value
            /></label
        >
        <p role="status">{value}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Length unit", value: "cm", disabled: true }}
/>
