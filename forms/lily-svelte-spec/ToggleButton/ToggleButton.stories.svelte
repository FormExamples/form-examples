<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ToggleButton from "./ToggleButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/ToggleButton",
        component: ToggleButton,
    });
</script>

<script lang="ts">
    let presses = $state(0);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const toggle = canvas.getByRole("button", { name: "Mute" });
        toggle.focus();
        await userEvent.keyboard("[Space>3/]");
        await expect(toggle).toHaveAttribute("aria-pressed", "true");
        await expect(canvas.getByRole("status")).toHaveTextContent("1");
        await userEvent.keyboard("{Enter}");
        await expect(toggle).toHaveAttribute("aria-pressed", "false");
        await userEvent.click(toggle);
        await expect(toggle).toHaveAttribute("aria-pressed", "true");
    }}
>
    <ToggleButton
        label="Mute"
        onclick={() => presses++}>Mute</ToggleButton
    >
    <output>{presses}</output>
</Story>
<Story
    name="Disabled"
    args={{ label: "Mute", pressed: true, disabled: true }}>Mute</Story
>

<Story
    name="Unavailable but focusable"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("button", { name: "Mute" });
        control.focus();
        await userEvent.keyboard("{Enter} ");
        await userEvent.click(control);
        await expect(control).toHaveFocus();
        await expect(control).toHaveAttribute("aria-pressed", "false");
    }}
>
    <ToggleButton
        label="Mute"
        aria-disabled="true">Mute</ToggleButton
    >
</Story>

<Story
    name="In a form"
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Bold" });
        await expect(button).toHaveAttribute("type", "button");
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-pressed", "true");
    }}
>
    <form><ToggleButton label="Bold">Bold</ToggleButton></form>
</Story>
