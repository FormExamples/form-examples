<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MultiSelect from "./MultiSelect.svelte";

    const { Story } = defineMeta({
        title: "Headless/MultiSelect",
        component: MultiSelect,
    });
</script>

<script lang="ts">
    let value = $state(["blue", "gold"]);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Multi Select", size: 3 }}
>
    <option value="1">Option 1</option><option value="2">Option 2</option><option value="3"
        >Option 3</option
    >
</Story>

<Story
    name="Reset selection"
    asChild
    play={async ({ canvas, userEvent }) => {
        const select = canvas.getByRole("listbox", { name: "Palette" });
        await expect(select).toHaveAttribute("multiple");
        await userEvent.selectOptions(select, "green");
        await expect(canvas.getByRole("status")).toHaveTextContent("green");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent(/^blue, gold$/));
        await expect(select).toHaveValue(["blue", "gold"]);
    }}
>
    <form>
        <MultiSelect
            label="Palette"
            name="colour"
            bind:value
        >
            <option value="blue">Blue</option>
            <option value="green">Green</option>
            <option value="gold">Gold</option>
        </MultiSelect>
        <p role="status">{value.join(", ")}</p>
        <button type="reset">Reset</button>
    </form>
</Story>
