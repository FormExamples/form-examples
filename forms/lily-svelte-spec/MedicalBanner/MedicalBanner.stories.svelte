<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MedicalBanner from "./MedicalBanner.svelte";
    const { Story } = defineMeta({ title: "Headless/MedicalBanner", component: MedicalBanner });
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
        await expect(canvas.getByRole("region", { name: "Appointment updates" })).toBeVisible();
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
    <MedicalBanner
        label="Appointment updates"
        dismissible
        aria-disabled={locked}
        closeLabel="Dismiss notice"
        onclose={() => (dismissed = true)}
    >
        <p>Your appointment time has changed.</p>
    </MedicalBanner>
    {#if dismissed}<p>Notice dismissed</p>{/if}
</Story>
