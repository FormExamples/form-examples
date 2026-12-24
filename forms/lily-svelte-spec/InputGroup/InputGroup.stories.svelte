<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import InputGroup from "./InputGroup.svelte";
    const { Story } = defineMeta({ title: "Headless/InputGroup", component: InputGroup });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const amount = canvas.getByRole("spinbutton", { name: "Amount in US dollars" });
        await userEvent.type(amount, "25");
        await expect(amount).toHaveValue(25);
    }}
>
    <InputGroup label="Payment">
        {#snippet prefix()}<span aria-hidden="true">$</span>{/snippet}
        <label
            >Amount in US dollars <input
                type="number"
                name="amount"
                min="0"
                step="0.01"
            /></label
        >
        {#snippet suffix()}<span aria-hidden="true">USD</span>{/snippet}
    </InputGroup>
</Story>
