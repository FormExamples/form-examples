<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AlertDialog from "./AlertDialog.svelte";

    const { Story } = defineMeta({
        title: "Headless/AlertDialog",
        component: AlertDialog,
    });
</script>

<script lang="ts">
    const hintId = $props.id();
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ title: "Alert Dialog" }}
>
    <p>Dialog content</p>
</Story>

<Story
    name="Return focus"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Delete draft" });
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        const dialog = canvas.getByRole("alertdialog", { name: "Delete this draft?" });
        await expect(dialog).toHaveAccessibleDescription(
            "This removes your draft. You can return to editing.",
        );
        await expect(dialog).toBeVisible();
        await expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true);
        await userEvent.keyboard("{Escape}");
        await expect(dialog).toBeVisible();
        await userEvent.click(canvas.getByRole("button", { name: "Keep draft" }));
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(canvas.queryByRole("alertdialog")).toBeNull();
    }}
>
    <button
        type="button"
        onclick={() => (open = true)}>Delete draft</button
    >
    <AlertDialog
        title="Delete this draft?"
        description="This removes your draft."
        aria-describedby={hintId}
        bind:open
        dismissible={false}
    >
        <p id={hintId}>You can return to editing.</p>
        <button
            type="button"
            onclick={() => (open = false)}>Keep draft</button
        ></AlertDialog
    >
</Story>
