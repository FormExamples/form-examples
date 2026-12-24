<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TextAreaInput from "./TextAreaInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/TextAreaInput",
        component: TextAreaInput,
    });
</script>

<script lang="ts">
    let value = $state("Ring the bell");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Delivery notes");
        await expect(field).toHaveAccessibleName("Delivery notes");
        await userEvent.clear(field);
        await userEvent.type(field, "Use the side door{Enter}Leave under cover");
        await expect(field).toHaveValue("Use the side door\nLeave under cover");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Ring the bell"));
        await expect(field).toHaveValue("Ring the bell");
    }}
>
    <form>
        <label
            >Delivery notes<TextAreaInput
                name="textarea"
                autoResize
                rows={1}
                bind:value
            /></label
        >
        <p role="status">{value}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Delivery notes", value: "Ring the bell", disabled: true }}
/>
