<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MultiSelectWithExtras from "./MultiSelectWithExtras.svelte";

    const { Story } = defineMeta({
        title: "Headless/MultiSelectWithExtras",
        component: MultiSelectWithExtras,
    });
</script>

<script lang="ts">
    const heading = $props.id();
    const hint = heading + "-hint";
    let value = $state(["Mon", "Wed"]);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Multi Select With Extras", size: 3 }}
>
    <option value="1">Option 1</option><option value="2">Option 2</option><option value="3"
        >Option 3</option
    >
</Story>

<Story
    name="Reset a prefilled form"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("listbox", { name: "Working days" });
        await expect(field).toHaveAttribute("name", "day");
        await expect(field).toHaveAccessibleDescription("Choose all days that apply.");
        await userEvent.deselectOptions(field, "Mon");
        await expect(field).toHaveValue(["Wed"]);
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Mon, Wed"));
        await expect(field).toHaveValue(["Mon", "Wed"]);
    }}
>
    <form>
        <h3 id={heading}>Working days</h3>
        <p id={hint}>Choose all days that apply.</p>
        <MultiSelectWithExtras
            name="day"
            aria-describedby={hint}
            aria-labelledby={heading}
            bind:value
        >
            <option value="Mon">Monday</option>
            <option value="Tue">Tuesday</option>
            <option value="Wed">Wednesday</option>
            {#snippet after()}<p role="status">{value.join(", ")}</p>{/snippet}
        </MultiSelectWithExtras>
        <button type="reset">Reset</button>
    </form>
</Story>
