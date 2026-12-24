<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AiLabel from "./AiLabel.svelte";
    const { Story } = defineMeta({ title: "Headless/AiLabel", component: AiLabel });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("img", { name: "AI-generated" })).toHaveTextContent(
            "AI-generated",
        );
    }}
>
    <p>Summary <AiLabel text="AI-generated" /></p>
</Story>
