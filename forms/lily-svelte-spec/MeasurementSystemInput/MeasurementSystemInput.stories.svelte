<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MeasurementSystemInput from "./MeasurementSystemInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/MeasurementSystemInput",
        component: MeasurementSystemInput,
    });
</script>

<script lang="ts">
    let value = $state("Metric");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Measurement system");
        await expect(field).toHaveAttribute("type", "text");
        await userEvent.clear(field);
        await userEvent.type(field, "Imperial");
        await expect(field).toHaveValue("Imperial");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Metric"));
        await expect(field).toHaveValue("Metric");
    }}
>
    <form>
        <label
            >Measurement system<MeasurementSystemInput
                name="system"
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
    args={{ label: "Measurement system", value: "Metric", disabled: true }}
/>
