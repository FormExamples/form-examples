<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import EmailInput from "./EmailInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/EmailInput",
        component: EmailInput,
    });
</script>

<script lang="ts">
    let value = $state("alex@example.com");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Email");
        await expect(field).toHaveAttribute("type", "email");
        await expect(field).toHaveAccessibleName("Email");
        await userEvent.clear(field);
        await userEvent.type(field, "sam@example.org");
        await expect(field).toHaveValue("sam@example.org");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(canvas.getByRole("status")).toHaveTextContent("alex@example.com"),
        );
        await expect(field).toHaveValue("alex@example.com");
    }}
>
    <form>
        <label
            >Email<EmailInput
                name="email"
                autocomplete="email"
                required
                bind:value
            /></label
        >
        <p role="status">{value}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Email", value: "alex@example.com", disabled: true }}
/>
