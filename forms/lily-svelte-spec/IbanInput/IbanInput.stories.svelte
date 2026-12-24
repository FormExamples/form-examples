<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import IbanInput from "./IbanInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/IbanInput",
        component: IbanInput,
    });
</script>

<script lang="ts">
    let value = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("IBAN");
        await expect(field).toHaveAttribute("type", "text");
        await userEvent.type(field, "XX00 SAMPLE");
        await expect(canvas.getByRole("status")).toHaveTextContent("Entered");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Empty"));
        await expect(field).toHaveValue("");
    }}
>
    <form>
        <label
            >IBAN<IbanInput
                bind:value
                required
            /></label
        >
        <p role="status">{value ? "Entered" : "Empty"}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "IBAN", disabled: true }}
/>
