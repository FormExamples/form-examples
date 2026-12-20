<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FloatButton from "./FloatButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/FloatButton",
        component: FloatButton,
    });
</script>

<script lang="ts">
    const hintId = $props.id();
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Help" });
        button.focus();
        await userEvent.keyboard("{Enter}");
        await expect(button).toHaveAttribute("aria-expanded", "true");
        await expect(canvas.getByText("Use Tab to reach the next field.")).toBeVisible();
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-expanded", "false");
    }}
>
    <div>
        <FloatButton
            label="Help"
            position="bottom-right"
            aria-expanded={open}
            aria-controls={hintId}
            onclick={() => (open = !open)}><span aria-hidden="true">?</span></FloatButton
        >
        <p
            id={hintId}
            hidden={!open}
        >
            Use Tab to reach the next field.
        </p>
    </div>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Help" })).toBeDisabled();
    }}
>
    <FloatButton
        label="Help"
        disabled><span aria-hidden="true">?</span></FloatButton
    >
</Story>
