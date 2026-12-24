<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Emoji from "./Emoji.svelte";
    const { Story } = defineMeta({ title: "Headless/Emoji", component: Emoji });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("img", { name: "Thumbs up" })).toHaveTextContent("👍");
    }}
>
    <p>
        <Emoji
            emoji="👍"
            label="Thumbs up"
        /> 12
    </p>
</Story>
