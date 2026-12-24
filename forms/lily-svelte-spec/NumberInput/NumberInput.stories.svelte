<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NumberInput from "./NumberInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/NumberInput",
        component: NumberInput,
    });
</script>

<script lang="ts">
    let value = $state<number | undefined>(0);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Seats");
        await expect(field).toHaveAccessibleName("Seats");
        await userEvent.clear(field);
        await expect(canvas.getByRole("status")).toHaveTextContent("No quantity");
        await userEvent.type(field, "5");

        await expect(canvas.getByRole("status")).toHaveTextContent("5");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("0"));
        await expect(field).toHaveValue(0);
    }}
>
    <form>
        <label
            >Seats<NumberInput
                min={0}
                step={1}
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value === undefined ? "No quantity" : value}</p>

        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Seats", disabled: true, value: 0 }}
/>
