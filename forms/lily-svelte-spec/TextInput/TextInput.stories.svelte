<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TextInput from "./TextInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/TextInput",
        component: TextInput,
    });
</script>

<script lang="ts">
    let value = $state("West");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Display name");
        await expect(field).toHaveAttribute("type", "text");
        await expect(field).toHaveAccessibleName("Display name");
        await userEvent.clear(field);
        await userEvent.type(field, "North");
        await expect(field).toHaveValue("North");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("West"));
        await expect(field).toHaveValue("West");
    }}
>
    <form>
        <label
            >Display name<TextInput
                name="text"
                autocomplete="nickname"
                bind:value
            /></label
        >
        <p role="status">{value}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Display name", value: "West", disabled: true }}
/>
