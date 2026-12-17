<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PageFeedback from "./PageFeedback.svelte";
    const { Story } = defineMeta({
        title: "Headless/PageFeedback",
        component: PageFeedback,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <PageFeedback
        label="Page feedback"
        yesLabel="Yes"
        noLabel="No"
    >
        <h2>Is this page useful?</h2>
        {#snippet yesResponse()}<p>Thank you for your feedback.</p>{/snippet}
        {#snippet noResponse()}<p>Thank you. Tell us what was wrong with this page.</p>{/snippet}
    </PageFeedback>
</Story>
