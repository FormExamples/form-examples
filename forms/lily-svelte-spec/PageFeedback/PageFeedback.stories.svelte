<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PageFeedback from "./PageFeedback.svelte";
    const { Story } = defineMeta({ title: "Headless/PageFeedback", component: PageFeedback });
</script>

<script lang="ts">
    let answer = $state<"yes" | "no">();
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const no = canvas.getByRole("button", { name: "No" });
        await userEvent.click(no);
        await waitFor(() =>
            expect(canvas.getByText("Thank you for letting us know.").parentElement).toHaveFocus(),
        );
        await userEvent.tab();
        await expect(canvas.getByRole("link", { name: "Contact the team" })).toHaveFocus();
        await userEvent.click(canvas.getByRole("button", { name: "Change answer" }));
        await userEvent.click(canvas.getByRole("button", { name: "Yes" }));
        await waitFor(() =>
            expect(canvas.getByText("Thank you for your feedback.").parentElement).toHaveFocus(),
        );
    }}
>
    <PageFeedback
        label="Page feedback"
        yesLabel="Yes"
        noLabel="No"
        bind:answer
    >
        <h2>Was this guide useful?</h2>
        {#snippet yesResponse()}<p>Thank you for your feedback.</p>{/snippet}
        {#snippet noResponse()}<p>Thank you for letting us know.</p>
            <a href="/contact">Contact the team</a>{/snippet}
    </PageFeedback>
    {#if answer}<button
            type="button"
            onclick={() => (answer = undefined)}>Change answer</button
        >{/if}
</Story>
