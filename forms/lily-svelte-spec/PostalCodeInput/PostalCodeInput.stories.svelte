<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PostalCodeInput from "./PostalCodeInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/PostalCodeInput",
        component: PostalCodeInput,
    });
</script>

<script lang="ts">
    let value = $state("01234");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Postal code");
        await expect(field).toHaveAttribute("type", "text");
        await userEvent.clear(field);
        await userEvent.type(field, "AB12 3CD");
        await expect(field).toHaveValue("AB12 3CD");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("01234"));
        await expect(field).toHaveValue("01234");
    }}
>
    <form>
        <label
            >Postal code<PostalCodeInput
                name="postalcode"
                bind:value
            /></label
        >
        <p role="status">{value}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Postal code", value: "01234", disabled: true }}
/>
