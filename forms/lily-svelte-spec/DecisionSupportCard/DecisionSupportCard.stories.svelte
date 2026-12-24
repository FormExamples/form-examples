<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DecisionSupportCard from "./DecisionSupportCard.svelte";

    const { Story } = defineMeta({
        title: "Headless/DecisionSupportCard",
        component: DecisionSupportCard,
    });
</script>

<script lang="ts">
    let dismissed = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <DecisionSupportCard
        summary="Penicillin allergy recorded"
        indicator="critical"
        indicatorLabel="Critical"
        sourceLabel="Local formulary"
        suggestions={[{ id: "cancel", label: "Cancel amoxicillin", isRecommended: true }]}
        dismissLabel="Dismiss"
        overrideReasons={[{ code: "aware", display: "Patient tolerated before" }]}
        overrideReasonLabel="Reason for dismissing"
        overrideReasonPlaceholder="Choose a reason"
    >
        <p>Amoxicillin is a penicillin.</p>
    </DecisionSupportCard>
</Story>

<Story
    name="Require a reason"
    asChild
    play={async ({ canvas, userEvent }) => {
        const reason = canvas.getByRole("combobox", { name: "Reason" });
        const dismiss = canvas.getByRole("button", { name: "Dismiss" });
        await userEvent.click(dismiss);
        await expect(reason).toHaveFocus();
        await expect(reason).toHaveAttribute("aria-invalid", "true");
        await userEvent.selectOptions(reason, "reviewed");
        await expect(reason).not.toHaveAttribute("aria-invalid");
        await userEvent.click(dismiss);
        await expect(canvas.getByText("Dismissed")).toBeVisible();
    }}
>
    {#if dismissed}
        <p>Dismissed</p>
    {:else}
        <DecisionSupportCard
            summary="Review requested"
            indicator="info"
            indicatorLabel="Information"
            sourceLabel="Review queue"
            dismissLabel="Dismiss"
            overrideReasons={[{ code: "reviewed", display: "Already reviewed" }]}
            overrideReasonLabel="Reason"
            overrideReasonPlaceholder="Choose a reason"
            onDismiss={(code) => (dismissed = code === "reviewed")}
        />
    {/if}
</Story>
