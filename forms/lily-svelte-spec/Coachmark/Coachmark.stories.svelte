<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Coachmark from "./Coachmark.svelte";

    const { Story } = defineMeta({
        title: "Headless/Coachmark",
        component: Coachmark,
    });
</script>

<script lang="ts">
    let open = $state(true);
    const hintId = $props.id();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{
        open: true,
        title: "New feature",
        description: "Try the new dashboard.",
        dismissLabel: "Dismiss",
    }}
/>

<Story
    name="Additional instructions"
    asChild
    play={async ({ canvas, userEvent }) => {
        const dialog = canvas.getByRole("dialog", { name: "Saved views" });
        await expect(dialog).toHaveAccessibleDescription(
            "Pin a view for quick access. You can unpin it later.",
        );
        await userEvent.click(canvas.getByRole("button", { name: "Got it" }));
        await expect(canvas.queryByRole("dialog")).toBeNull();
    }}
>
    <div>
        <p id={hintId}>You can unpin it later.</p>
        <Coachmark
            {open}
            title="Saved views"
            description="Pin a view for quick access."
            aria-describedby={hintId}
            dismissLabel="Got it"
            onDismiss={() => (open = false)}
        />
    </div>
</Story>
