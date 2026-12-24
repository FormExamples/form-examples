<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MeasurementInstanceInput from "./MeasurementInstanceInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/MeasurementInstanceInput",
        component: MeasurementInstanceInput,
    });
</script>

<script lang="ts">
    let value = $state("120 cm");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Panel width");
        await expect(field).toHaveAttribute("type", "text");
        await userEvent.clear(field);
        await userEvent.type(field, "1.25 m");
        await expect(field).toHaveValue("1.25 m");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("120 cm"));
        await expect(field).toHaveValue("120 cm");
    }}
>
    <form>
        <label
            >Panel width<MeasurementInstanceInput
                name="instance"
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
    args={{ label: "Panel width", value: "120 cm", disabled: true }}
/>
