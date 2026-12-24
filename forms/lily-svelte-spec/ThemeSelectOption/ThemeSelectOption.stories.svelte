<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ThemeSelectOption from "./ThemeSelectOption.svelte";

    import ThemeSelect from "../ThemeSelect/ThemeSelect.svelte";
    const { Story } = defineMeta({
        title: "Headless/ThemeSelectOption",
        component: ThemeSelectOption,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Colour scheme" });
        await expect(field).toHaveValue("dark");
        await userEvent.selectOptions(field, "light");
        await expect(field).toHaveValue("light");
        await expect(canvas.getByRole("option", { name: "System" })).toBeDisabled();
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(field).toHaveValue("dark"));
    }}
>
    <form>
        <label
            >Colour scheme<ThemeSelect name="theme">
                <ThemeSelectOption value="light">Light</ThemeSelectOption>
                <ThemeSelectOption
                    value="dark"
                    selected>Dark</ThemeSelectOption
                >
                <ThemeSelectOption
                    value="system"
                    disabled>System</ThemeSelectOption
                >
            </ThemeSelect></label
        >

        <button type="reset">Reset</button>
    </form>
</Story>
