<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Fieldset from "./Fieldset.svelte";
    import TextInput from "../TextInput/TextInput.svelte";
    const { Story } = defineMeta({ title: "Headless/Fieldset", component: Fieldset });
</script>

<script lang="ts">
    let sameAddress = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const street = canvas.getByRole("textbox", { name: "Street" });
        await expect(canvas.getByRole("group", { name: "Shipping address" })).toBeInTheDocument();
        await expect(street).toBeDisabled();
        await userEvent.click(canvas.getByRole("checkbox", { name: "Use billing address" }));
        await expect(street).toBeEnabled();
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={sameAddress}
        />Use billing address</label
    >
    <Fieldset
        legend="Shipping address"
        disabled={sameAddress}
    >
        <label
            >Street <TextInput
                name="street"
                autocomplete="shipping address-line1"
            /></label
        >
        <label
            >Town or city <TextInput
                name="city"
                autocomplete="shipping address-level2"
            /></label
        >
    </Fieldset>
</Story>
