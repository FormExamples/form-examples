<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ErrorMessage from "./ErrorMessage.svelte";
    import TextInput from "../TextInput/TextInput.svelte";
    const { Story } = defineMeta({ title: "Headless/ErrorMessage", component: ErrorMessage });
</script>

<script lang="ts">
    const errorId = $props.id();
    let title = $state("");
    let checked = $state(false);
    const invalid = $derived(checked && !title.trim());
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const title = canvas.getByRole("textbox", { name: "Title" });
        await userEvent.click(canvas.getByRole("button", { name: "Check title" }));
        const error = canvas.getByRole("alert");
        await expect(error).toHaveTextContent("Enter a title");
        await expect(title).toHaveAttribute("aria-errormessage", error.id);
        await userEvent.type(title, "Draft");
        await expect(title).not.toHaveAttribute("aria-errormessage");
        await expect(error).toHaveTextContent(/^$/);
    }}
>
    <label
        >Title <TextInput
            bind:value={title}
            required
            aria-invalid={invalid}
            aria-errormessage={invalid ? errorId : undefined}
        /></label
    >
    <button
        type="button"
        onclick={() => (checked = true)}>Check title</button
    >
    <ErrorMessage id={errorId}>{invalid ? "Enter a title" : ""}</ErrorMessage>
</Story>
