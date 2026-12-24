<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Input from "./Input.svelte";

    const { Story } = defineMeta({
        title: "Headless/Input",
        component: Input,
    });
</script>

<script lang="ts">
    let value = $state("");
    let quantity = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Project name");
        await expect(field).toHaveAccessibleName("Project name");
        await userEvent.type(field, "Atlas");
        await expect(canvas.getByRole("status")).toHaveTextContent("Entered");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Empty"));
        await expect(field).toHaveValue("");
    }}
>
    <form>
        <label
            >Project name<Input
                bind:value
                required
            /></label
        >
        <p role="status">{value ? "Entered" : "Empty"}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Project name", disabled: true }}
/>

<Story
    name="Numeric text"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Quantity");
        await userEvent.type(field, "0");
        await expect(canvas.getByRole("status")).toHaveTextContent("0 items");
        await userEvent.clear(field);
        await expect(canvas.getByRole("status")).toHaveTextContent("No quantity");
    }}
>
    <label
        >Quantity<Input
            type="number"
            min={0}
            bind:value={quantity}
        /></label
    >
    <p role="status">{quantity.length ? quantity + " items" : "No quantity"}</p>
</Story>
