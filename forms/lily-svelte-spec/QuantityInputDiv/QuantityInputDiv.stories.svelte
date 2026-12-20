<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import QuantityInputDiv from "./QuantityInputDiv.svelte";
    const { Story } = defineMeta({
        title: "Headless/QuantityInputDiv",
        component: QuantityInputDiv,
    });
    const units = [
        { value: "kg", label: "kilograms", min: 0, max: 300, step: 0.1 },
        { value: "[lb_av]", label: "pounds", min: 0, max: 660, step: 0.1 },
    ];
</script>

<script lang="ts">
    let metricOnly = $state(false);
    let chosenUnit = $state("[lb_av]");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <QuantityInputDiv
        label="Weight"
        magnitudeLabel="Amount"
        unitLabel="Unit"
        name="weight"
        {units}
    />
</Story>

<Story
    name="One unit"
    tags={["autodocs", "!dev"]}
>
    <QuantityInputDiv
        label="Height"
        magnitudeLabel="Amount"
        units={[{ value: "cm", label: "centimetres", min: 30, max: 250 }]}
    />
</Story>

<Story
    name="Reset weight"
    asChild
    play={async ({ canvas, userEvent }) => {
        const amount = canvas.getByRole("spinbutton", { name: "Amount" });
        const unit = canvas.getByRole("combobox", { name: "Unit" });
        await expect(unit).toHaveValue("[lb_av]");
        await userEvent.selectOptions(unit, "kg");
        await expect(amount).toHaveAttribute("max", "300");
        await expect(amount).toHaveValue(120);
        await userEvent.clear(amount);
        await userEvent.type(amount, "65.5");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(unit).toHaveValue("[lb_av]"));
        await waitFor(() => expect(amount).toHaveAttribute("max", "660"));
        await expect(amount).toHaveValue(120);
    }}
>
    <form>
        <QuantityInputDiv
            label="Weight"
            magnitudeLabel="Amount"
            unitLabel="Unit"
            name="weight"
            {units}
            unit="[lb_av]"
            magnitude="120"
        /><button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Changing unit choices"
    asChild
    play={async ({ canvas, userEvent }) => {
        const amount = canvas.getByRole("spinbutton", { name: "Amount" });
        await userEvent.click(canvas.getByRole("checkbox", { name: "Kilograms only" }));
        await expect(canvas.queryByRole("combobox")).toBeNull();
        await expect(amount).toHaveAccessibleDescription("kilograms");
        await expect(amount).toHaveAttribute("max", "300");
        await expect(amount).toHaveValue(60);
        await expect(canvas.getByText("kg")).toBeVisible();
        await userEvent.click(canvas.getByRole("checkbox", { name: "Kilograms only" }));
        await expect(canvas.getByRole("combobox", { name: "Unit" })).toHaveValue("kg");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={metricOnly}
            /> Kilograms only</label
        >
        <QuantityInputDiv
            label="Weight"
            magnitudeLabel="Amount"
            unitLabel="Unit"
            units={metricOnly ? units.slice(0, 1) : units}
            bind:unit={chosenUnit}
            magnitude="60"
            name="weight"
        />
        <output>{chosenUnit}</output>
    </div>
</Story>
