<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FileDialog from "./FileDialog.svelte";

    const { Story } = defineMeta({
        title: "Headless/FileDialog",
        component: FileDialog,
    });
</script>

<script lang="ts">
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "File Dialog" }}
>
    <p>Dialog content</p>
</Story>

<Story
    name="Return focus"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Choose a file" });
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        const dialog = canvas.getByRole("dialog", { name: "Recent files" });
        await expect(dialog).toBeVisible();
        await expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(canvas.queryByRole("dialog")).toBeNull();
    }}
>
    <button
        type="button"
        onclick={() => (open = true)}>Choose a file</button
    >
    <FileDialog
        label="Recent files"
        bind:open
        ><button
            type="button"
            onclick={() => (open = false)}>Meeting notes.txt</button
        ><button
            type="button"
            onclick={() => (open = false)}>Cancel</button
        ></FileDialog
    >
</Story>
