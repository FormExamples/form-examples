<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ContextualHelp from "./ContextualHelp.svelte";

    const { Story } = defineMeta({
        title: "Headless/ContextualHelp",
        component: ContextualHelp,
    });
</script>

<script lang="ts">
    let expanded = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Delivery help" });
        await userEvent.click(trigger);
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
        await expect(canvas.getByRole("dialog")).toHaveAccessibleName("Delivery help");
        await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        await expect(canvas.getByRole("button", { name: "Continue" })).toHaveFocus();
    }}
>
    <ContextualHelp
        label="Delivery help"
        triggerLabel="?"
        bind:expanded
    >
        <p>Delivery takes two working days.</p>
    </ContextualHelp>
    <button type="button">Continue</button>
</Story>
