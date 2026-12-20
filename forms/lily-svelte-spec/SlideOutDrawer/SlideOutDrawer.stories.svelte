<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SlideOutDrawer from "./SlideOutDrawer.svelte";

    const { Story } = defineMeta({
        title: "Headless/SlideOutDrawer",
        component: SlideOutDrawer,
    });
</script>

<script lang="ts">
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Slide Out Drawer" }}
>
    <p>Panel content</p>
</Story>

<Story
    name="Return focus"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Open navigation" });
        trigger.focus();
        await userEvent.keyboard("{Enter}");
        const dialog = canvas.getByRole("dialog", { name: "Navigation" });
        await expect(dialog).toBeVisible();
        await expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(canvas.queryByRole("dialog")).toBeNull();
    }}
>
    <button
        type="button"
        onclick={() => (open = true)}>Open navigation</button
    >
    <SlideOutDrawer
        label="Navigation"
        bind:open
        ><nav aria-label="Sections"><a href="#overview">Overview</a></nav>
        <button
            type="button"
            onclick={() => (open = false)}>Close navigation</button
        ></SlideOutDrawer
    >
</Story>
