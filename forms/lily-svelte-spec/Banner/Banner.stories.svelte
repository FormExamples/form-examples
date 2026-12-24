<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Banner from "./Banner.svelte";
    const { Story } = defineMeta({ title: "Headless/Banner", component: Banner });
</script>

<script lang="ts">
    let locked = $state(true);
    let dismissed = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const close = canvas.getByRole("button", { name: "Dismiss notice" });
        await expect(close).toHaveAttribute("aria-disabled", "true");
        close.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("region", { name: "Library updates" })).toBeVisible();
        await userEvent.click(canvas.getByRole("checkbox"));
        close.focus();
        await userEvent.keyboard(" ");
        await expect(canvas.queryByRole("region")).toBeNull();
        await expect(canvas.getByText("Notice dismissed")).toBeVisible();
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={locked}
        /> Hold notice open</label
    >
    <Banner
        label="Library updates"
        dismissible
        aria-disabled={locked}
        closeLabel="Dismiss notice"
        onclose={() => (dismissed = true)}
    >
        <p>The library closes at four today.</p>
    </Banner>
    {#if dismissed}<p>Notice dismissed</p>{/if}
</Story>
