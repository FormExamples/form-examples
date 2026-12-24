<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ThemeSelect from "./ThemeSelect.svelte";

    import ThemeSelectOption from "../ThemeSelectOption/ThemeSelectOption.svelte";
    const { Story } = defineMeta({
        title: "Headless/ThemeSelect",
        component: ThemeSelect,
    });
</script>

<script lang="ts">
    let theme = $state("dark");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Colour scheme" });
        await expect(field).toHaveProperty("multiple", false);
        await expect(field).toHaveValue("dark");
        await userEvent.selectOptions(field, "light");
        await expect(field).toHaveValue("light");
        await expect(canvas.getByRole("status")).toHaveTextContent("light");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(field).toHaveValue("dark"));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("dark"));
    }}
>
    <form>
        <label
            >Colour scheme<ThemeSelect
                name="theme"
                bind:value={theme}
            >
                <ThemeSelectOption value="light">Light</ThemeSelectOption>
                <ThemeSelectOption value="dark">Dark</ThemeSelectOption>
                <ThemeSelectOption value="system">System</ThemeSelectOption>
            </ThemeSelect></label
        >
        <p role="status">{theme}</p>
        <button type="reset">Reset</button>
    </form>
</Story>
