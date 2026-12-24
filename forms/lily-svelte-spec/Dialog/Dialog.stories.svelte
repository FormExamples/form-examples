<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Dialog from "./Dialog.svelte";

    const { Story } = defineMeta({
        title: "Headless/Dialog",
        component: Dialog,
    });
</script>

<script lang="ts">
    let open = $state(false);
    let editing = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Dialog" }}
>
    <p>Dialog content</p>
</Story>

<Story
    name="Return focus"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Edit profile" });
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        const dialog = canvas.getByRole("dialog", { name: "Profile details" });
        await expect(dialog).toBeVisible();
        await expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true);
        await userEvent.keyboard("{Escape}");
        await expect(dialog).toBeVisible();
        await expect(canvas.getByRole("status")).toHaveTextContent("Editing cancelled");
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(canvas.queryByRole("dialog")).toBeNull();
    }}
>
    <button
        type="button"
        onclick={() => {
            editing = true;
            open = true;
        }}>Edit profile</button
    >
    <Dialog
        label="Profile details"
        bind:open
        onkeydown={(event) => {
            if (editing && event.key === "Escape" && !event.isComposing) {
                event.preventDefault();
                editing = false;
            }
        }}
    >
        <label
            >Display name <input
                value="Alex"
                readonly={!editing}
            /></label
        >
        <p role="status">{editing ? "Editing" : "Editing cancelled"}</p>
        <button
            type="button"
            onclick={() => (open = false)}>Done</button
        ></Dialog
    >
</Story>
