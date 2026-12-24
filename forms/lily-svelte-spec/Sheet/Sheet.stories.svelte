<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Sheet from "./Sheet.svelte";

    const { Story } = defineMeta({
        title: "Headless/Sheet",
        component: Sheet,
    });
</script>

<script lang="ts">
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Sheet" }}
>
    <p>Panel content</p>
</Story>

<Story
    name="Return focus"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Share report" });
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        const dialog = canvas.getByRole("dialog", { name: "Share report" });
        await expect(dialog).toBeVisible();
        await expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(canvas.queryByRole("dialog")).toBeNull();
    }}
>
    <button
        type="button"
        onclick={() => (open = true)}>Share report</button
    >
    <Sheet
        label="Share report"
        bind:open
        ><p>Choose how to share the report.</p>
        <button
            type="button"
            onclick={() => (open = false)}>Cancel</button
        ></Sheet
    >
</Story>
