<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Select from "./Select.svelte";

    const { Story } = defineMeta({
        title: "Headless/Select",
        component: Select,
    });
</script>

<script lang="ts">
    let value = $state("gold");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Paper size" });
        await expect(field).not.toHaveAttribute("multiple");
        await expect(field).toHaveValue("a4");
        await userEvent.selectOptions(field, "letter");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(field).toHaveValue("a4"));
    }}
>
    <form>
        <label
            >Paper size<Select name="paper">
                <option value="letter">Letter</option>
                <option
                    value="a4"
                    selected>A4</option
                >
            </Select></label
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Reset selection"
    asChild
    play={async ({ canvas, userEvent }) => {
        const select = canvas.getByRole("combobox", { name: "Palette" });
        await userEvent.selectOptions(select, "green");
        await expect(canvas.getByRole("status")).toHaveTextContent("green");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent(/^gold$/));
        await expect(select).toHaveValue("gold");
    }}
>
    <form>
        <Select
            label="Palette"
            name="colour"
            bind:value
        >
            <option value="blue">Blue</option>
            <option value="green">Green</option>
            <option value="gold">Gold</option>
        </Select>
        <p role="status">{value}</p>
        <button type="reset">Reset</button>
    </form>
</Story>
