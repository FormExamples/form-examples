<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Autosuggest from "./Autosuggest.svelte";

    const { Story } = defineMeta({
        title: "Headless/Autosuggest",
        component: Autosuggest,
    });
</script>

<script lang="ts">
    const hint = $props.id();
    let fruit = $state("apple");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Fruit" });
        await userEvent.type(field, "ap{ArrowUp}");
        await expect(field).toHaveAttribute(
            "aria-activedescendant",
            canvas.getByRole("option", { name: "Apricot", selected: true }).id,
        );
        await userEvent.keyboard("{Enter}");
        await expect(field).toHaveValue("apricot");
        await expect(field).toHaveFocus();
        await expect(field).toHaveAttribute("aria-expanded", "false");
    }}
>
    <Autosuggest
        label="Fruit"
        suggestions={[
            { value: "apple", label: "Apple" },
            { value: "apricot", label: "Apricot" },
        ]}
    />
</Story>

<Story
    name="NoResults"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox");
        await userEvent.type(field, "pear");
        await expect(field).toHaveAttribute("aria-expanded", "false");
        await expect(field).not.toHaveAttribute("aria-activedescendant");
    }}
>
    <Autosuggest
        label="Fruit"
        suggestions={[]}
    />
</Story>

<Story
    name="Reset a suggestion"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Fruit" });
        await expect(field).toHaveAccessibleDescription("Use the arrows to choose.");
        await userEvent.click(field);
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("listbox", { name: "Fruit" })).toBeVisible();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("pear");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("apple"));
        await expect(field).toHaveValue("apple");
        await expect(field).toHaveAttribute("aria-expanded", "false");
    }}
>
    <form>
        <p id={hint}>Use the arrows to choose.</p>
        <Autosuggest
            aria-label="Fruit"
            aria-describedby={hint}
            name="fruit"
            bind:value={fruit}
            suggestions={[
                { value: "pear", label: "Pear" },
                { value: "apple", label: "Apple" },
            ]}
        />
        <p role="status">{fruit}</p>
        <button type="reset">Reset</button>
    </form>
</Story>
