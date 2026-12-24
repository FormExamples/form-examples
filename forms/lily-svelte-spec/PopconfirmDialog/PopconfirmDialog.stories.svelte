<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PopconfirmDialog from "./PopconfirmDialog.svelte";

    const { Story } = defineMeta({
        title: "Headless/PopconfirmDialog",
        component: PopconfirmDialog,
    });
</script>

<script lang="ts">
    let open = $state(true);
    const hintId = $props.id();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{
        open: true,
        title: "Delete this item?",
        description: "This cannot be undone.",
        confirmLabel: "Delete",
        cancelLabel: "Cancel",
    }}
/>

<Story
    name="Additional instructions"
    asChild
    play={async ({ canvas, userEvent }) => {
        const dialog = canvas.getByRole("alertdialog", { name: "Remove shortcut?" });
        await expect(dialog).toHaveAccessibleDescription(
            "This removes the shortcut. The file stays in your library.",
        );
        await userEvent.click(canvas.getByRole("button", { name: "Keep shortcut" }));
        await expect(canvas.queryByRole("alertdialog")).toBeNull();
    }}
>
    <div>
        <p id={hintId}>The file stays in your library.</p>
        <PopconfirmDialog
            {open}
            title="Remove shortcut?"
            description="This removes the shortcut."
            aria-describedby={hintId}
            confirmLabel="Remove"
            cancelLabel="Keep shortcut"
            onconfirm={() => (open = false)}
            oncancel={() => (open = false)}
        />
    </div>
</Story>
