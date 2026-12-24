<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import StickyPromoBanner from "./StickyPromoBanner.svelte";
    const { Story } = defineMeta({
        title: "Headless/StickyPromoBanner",
        component: StickyPromoBanner,
    });
</script>

<script lang="ts">
    let open = $state(true);
    let locked = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const dismiss = canvas.getByRole("button", { name: "Dismiss event" });
        dismiss.focus();
        await userEvent.keyboard("{Enter}");
        await expect(dismiss).toBeVisible();
        await userEvent.click(canvas.getByRole("checkbox"));
        await userEvent.click(dismiss);
        await expect(dismiss).not.toBeVisible();
        await userEvent.click(canvas.getByRole("button", { name: "Show event" }));
        await expect(dismiss).toBeVisible();
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={locked}
        /> Lock announcement</label
    >
    <StickyPromoBanner
        label="Events"
        dismissLabel="Dismiss event"
        {open}
        aria-disabled={locked}
        ondismiss={() => (open = false)}><p>Book club registration is open.</p></StickyPromoBanner
    >
    {#if !open}<button
            type="button"
            onclick={() => (open = true)}>Show event</button
        >{/if}
</Story>
