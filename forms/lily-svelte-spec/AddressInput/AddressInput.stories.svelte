<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AddressInput from "./AddressInput.svelte";
    import TextInput from "../TextInput/TextInput.svelte";
    const { Story } = defineMeta({ title: "Headless/AddressInput", component: AddressInput });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("group", { name: "Delivery address" })).toBeInTheDocument();
        const street = canvas.getByRole("textbox", { name: "Street address" });
        await userEvent.click(street);
        await userEvent.tab();
        await expect(canvas.getByRole("textbox", { name: "Town or city" })).toHaveFocus();
    }}
>
    <AddressInput label="Delivery address">
        <label
            >Street address <TextInput
                name="street"
                autocomplete="shipping address-line1"
            /></label
        >
        <label
            >Town or city <TextInput
                name="town"
                autocomplete="shipping address-level2"
            /></label
        >
        <label
            >Postal code <TextInput
                name="postcode"
                autocomplete="shipping postal-code"
            /></label
        >
    </AddressInput>
</Story>
