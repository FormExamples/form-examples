<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import GovernmentBanner from "./GovernmentBanner.svelte";
    const { Story } = defineMeta({
        title: "Headless/GovernmentBanner",
        component: GovernmentBanner,
    });
</script>

<script lang="ts">
    let expanded = $state(false);
    let locked = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const toggle = canvas.getByRole("button", { name: "About this service" });
        const info = canvas.getByText("Managed by the city library team.");
        await expect(toggle).toHaveAttribute("aria-controls", info.parentElement?.id);
        toggle.focus();
        await userEvent.keyboard("{Enter}");
        await expect(info).not.toBeVisible();
        await userEvent.click(canvas.getByRole("checkbox"));
        toggle.focus();
        await userEvent.keyboard(" ");
        await expect(info).toBeVisible();
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await userEvent.keyboard("{Enter}");
        await expect(toggle).toHaveFocus();
        await expect(info).not.toBeVisible();
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={locked}
        /> Lock details</label
    >
    <GovernmentBanner
        label="Service information"
        headerText="City library service"
        expandLabel="About this service"
        aria-disabled={locked}
        bind:expanded
    >
        <p>Managed by the city library team.</p></GovernmentBanner
    >
</Story>
