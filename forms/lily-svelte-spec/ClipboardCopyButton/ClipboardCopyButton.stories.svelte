<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect } from "storybook/test";
    import ClipboardCopyButton from "./ClipboardCopyButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/ClipboardCopyButton",
        component: ClipboardCopyButton,
    });
</script>

<script lang="ts">
    let field = $state<HTMLInputElement>();
    let message = $state("");
    function unavailable(): never {
        throw new Error("Copy unavailable");
    }
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Copy link", text: "https://example.com" }}
>
    Copy link
</Story>

<Story
    name="Manual copy"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox");
        await userEvent.click(canvas.getByRole("button"));
        await expect(field).toHaveFocus();
        if (!(field instanceof HTMLInputElement)) throw new Error("Expected a link field");
        await expect(field.selectionStart).toBe(0);
        await expect(field.selectionEnd).toBe(field.value.length);
        await expect(canvas.getByRole("status")).toHaveTextContent(
            "Copy the selected link manually.",
        );
    }}
>
    <input
        bind:this={field}
        aria-label="Link"
        readonly
        value="https://example.com"
    />
    <ClipboardCopyButton
        label="Copy link"
        copy={unavailable}
        fallback={field}
        onerror={() => (message = "Copy the selected link manually.")}
        >Copy link</ClipboardCopyButton
    >
    <p role="status">{message}</p>
</Story>

<Story
    name="Unavailable"
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button");
        button.focus();
        await userEvent.keyboard("{Enter}");
        await expect(button).toHaveFocus();
        await expect(canvas.getByRole("status").textContent).toBe("");
    }}
>
    <ClipboardCopyButton
        label="Copy link"
        aria-disabled="true"
        copy={unavailable}
        onerror={() => (message = "Copy attempted")}>Copy link</ClipboardCopyButton
    >
    <p role="status">{message}</p>
</Story>
