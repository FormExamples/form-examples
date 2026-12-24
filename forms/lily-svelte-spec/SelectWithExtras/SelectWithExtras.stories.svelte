<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SelectWithExtras from "./SelectWithExtras.svelte";

    const { Story } = defineMeta({
        title: "Headless/SelectWithExtras",
        component: SelectWithExtras,
    });
</script>

<script lang="ts">
    const hint = $props.id();
    let value = $state("Tue");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Length unit" });
        await expect(field).toHaveValue("cm");
        await userEvent.selectOptions(field, "m");
        await expect(field).toHaveValue("m");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(field).toHaveValue("cm"));
    }}
>
    <form>
        <SelectWithExtras label="Length unit">
            {#snippet before()}<span>Length</span>{/snippet}
            <option value="m">Metres</option>
            <option
                value="cm"
                selected>Centimetres</option
            >
            {#snippet after()}<span>Metric</span>{/snippet}
        </SelectWithExtras>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Reset a prefilled form"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Delivery day" });
        await expect(field).toHaveAttribute("name", "day");
        await expect(field).toHaveAccessibleDescription("Choose one weekday.");
        await userEvent.selectOptions(field, "Mon");
        await expect(field).toHaveValue("Mon");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Tue"));
        await expect(field).toHaveValue("Tue");
    }}
>
    <form>
        <p id={hint}>Choose one weekday.</p>
        <SelectWithExtras
            name="day"
            aria-describedby={hint}
            aria-label="Delivery day"
            bind:value
        >
            <option value="Mon">Monday</option>
            <option value="Tue">Tuesday</option>
            <option value="Wed">Wednesday</option>
            {#snippet after()}<p role="status">{value}</p>{/snippet}
        </SelectWithExtras>
        <button type="reset">Reset</button>
    </form>
</Story>
