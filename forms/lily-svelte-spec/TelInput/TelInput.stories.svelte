<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TelInput from "./TelInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/TelInput",
        component: TelInput,
    });
</script>

<script lang="ts">
    let value = $state("+44 20 7946 0123");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Telephone");
        await expect(field).toHaveAttribute("type", "tel");
        await expect(field).toHaveAccessibleName("Telephone");
        await userEvent.clear(field);
        await userEvent.type(field, "+44 20 7946 0321");
        await expect(field).toHaveValue("+44 20 7946 0321");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(canvas.getByRole("status")).toHaveTextContent("+44 20 7946 0123"),
        );
        await expect(field).toHaveValue("+44 20 7946 0123");
    }}
>
    <form>
        <label
            >Telephone<TelInput
                name="tel"
                bind:value
            /></label
        >
        <p role="status">{value}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Telephone", value: "+44 20 7946 0123", disabled: true }}
/>
