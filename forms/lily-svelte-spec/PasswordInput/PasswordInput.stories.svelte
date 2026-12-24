<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PasswordInput from "./PasswordInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/PasswordInput",
        component: PasswordInput,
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
        const field = canvas.getByLabelText("Password");
        await expect(field).toHaveAttribute("type", "password");
        await userEvent.type(field, "sample");
        await expect(canvas.getByRole("status")).toHaveTextContent("Entered");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Empty"));
        await expect(field).toHaveValue("");
    }}
>
    <form>
        <label
            >Password<PasswordInput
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
    args={{ label: "Password", disabled: true }}
/>
