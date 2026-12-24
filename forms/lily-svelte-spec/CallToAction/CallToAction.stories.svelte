<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CallToAction from "./CallToAction.svelte";

    const { Story } = defineMeta({
        title: "Headless/CallToAction",
        component: CallToAction,
    });
</script>

<script lang="ts">
    let ready = $state(false);
    let started = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Start export" });
        await expect(button).toHaveAttribute("aria-disabled", "true");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Include report" }));
        await expect(button).toHaveAttribute("aria-disabled", "false");
        button.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Export started");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={ready}
            /> Include report</label
        >
        <CallToAction
            aria-disabled={!ready}
            onclick={() => (started = true)}><span>Start export</span></CallToAction
        >
        <output>{started ? "Export started" : ""}</output>
    </div>
</Story>
<Story
    name="Navigation"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("link", { name: "View reports" })).toHaveAttribute(
            "href",
            "/reports",
        );
    }}
>
    <CallToAction href="/reports">View reports</CallToAction>
</Story>
<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Start export" })).toBeDisabled();
    }}
>
    <CallToAction disabled>Start export</CallToAction>
</Story>
