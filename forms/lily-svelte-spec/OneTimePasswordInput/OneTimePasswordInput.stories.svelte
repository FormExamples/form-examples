<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import OneTimePasswordInput from "./OneTimePasswordInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/OneTimePasswordInput",
        component: OneTimePasswordInput,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Verification code", length: 6 }}
/>

<Story
    name="Alphanumeric"
    asChild
    play={async ({ canvas, userEvent }) => {
        const code = canvas.getByRole("textbox", { name: "Email code" });
        await expect(code).toHaveAttribute("type", "text");
        await expect(code).toHaveAttribute("autocomplete", "one-time-code");
        await expect(code).toHaveAttribute("inputmode", "text");
        await userEvent.type(code, "A01B2");
        await expect(code).toHaveValue("A01B");
    }}
>
    <OneTimePasswordInput
        label="Email code"
        length={4}
        inputMode="text"
        pattern="[A-Z0-9]*"
    />
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("textbox")).toBeDisabled();
    }}
>
    <OneTimePasswordInput
        label="Verification code"
        length={6}
        disabled
    />
</Story>
