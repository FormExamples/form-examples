<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import LightboxDialog from "./LightboxDialog.svelte";
    const { Story } = defineMeta({
        title: "Headless/LightboxDialog",
        component: LightboxDialog,
    });
</script>

<script lang="ts">
    let open = $state(false);
    let page = $state(1);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <LightboxDialog
        label="Harbour at dawn, photo 1 of 3"
        closeLabel="Close"
        previousLabel="Previous photo"
        nextLabel="Next photo"
        open
    >
        <p>The picture goes here.</p>
        {#snippet caption()}Boats moored in the harbour at dawn.{/snippet}
    </LightboxDialog>
</Story>

<Story
    name="Return focus"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "View photo" });
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        const dialog = canvas.getByRole("dialog", { name: "Harbour at dawn" });
        await expect(dialog).toBeVisible();
        await expect(dialog.querySelectorAll("button")).toHaveLength(2);
        await expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true);
        await userEvent.click(canvas.getByRole("textbox", { name: "Caption" }));
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByText("Photo 1")).toBeVisible();
        canvas.getByRole("button", { name: "Next photo" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByText("Photo 2")).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Previous photo" })).toBeVisible();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(canvas.getByText("Photo 1")).toBeVisible();
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(canvas.queryByRole("dialog")).toBeNull();
    }}
>
    <button
        type="button"
        onclick={() => (open = true)}>View photo</button
    >
    <LightboxDialog
        label="Harbour at dawn"
        bind:open
        closeLabel="Close"
        nextLabel="Next photo"
        previousLabel={page > 1 ? "Previous photo" : " "}
        onPrevious={() => (page -= 1)}
        onNext={() => (page += 1)}
        ><p>Photo {page}</p>
        {#snippet caption()}<label>Caption <input value="Harbour" /></label
            >{/snippet}</LightboxDialog
    >
</Story>
