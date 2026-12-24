<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SharePage from "./SharePage.svelte";
    const { Story } = defineMeta({ title: "Headless/SharePage", component: SharePage });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const group = canvas.getByRole("group", { name: "Share the library guide" });
        await expect(group).toContainElement(canvas.getByRole("link", { name: "Share by email" }));
        await expect(group).toContainElement(
            canvas.getByRole("link", { name: "Share by text message" }),
        );
    }}
>
    <SharePage label="Share the library guide">
        <a href="mailto:?body=https%3A%2F%2Fexample.org%2Fguide">Share by email</a>
        <a href="sms:?body=https%3A%2F%2Fexample.org%2Fguide">Share by text message</a>
    </SharePage>
</Story>
