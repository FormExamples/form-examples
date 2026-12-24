<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TimeoutDialog from "./TimeoutDialog.svelte";

    const { Story } = defineMeta({
        title: "Headless/TimeoutDialog",
        component: TimeoutDialog,
    });
</script>

<script lang="ts">
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "TimeoutDialog" }}
>
    <span>TimeoutDialog</span>
</Story>

<Story
    name="Return focus"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Show session warning" });
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        const dialog = canvas.getByRole("alertdialog", { name: "Session ending soon" });
        await expect(dialog).toBeVisible();
        await expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true);

        await userEvent.click(canvas.getByRole("button", { name: "Stay signed in" }));
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(canvas.queryByRole("alertdialog")).toBeNull();
    }}
>
    <button
        type="button"
        onclick={() => (open = true)}>Show session warning</button
    >
    <TimeoutDialog
        label="Session ending soon"
        bind:open
        ><p>Do you want to stay signed in?</p>
        <button
            type="button"
            onclick={() => (open = false)}>Stay signed in</button
        ></TimeoutDialog
    >
</Story>
