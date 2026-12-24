<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Hint from "./Hint.svelte";
    import TextInput from "../TextInput/TextInput.svelte";
    const { Story } = defineMeta({ title: "Headless/Hint", component: Hint });
</script>

<script lang="ts">
    const hintId = $props.id();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const input = canvas.getByRole("textbox", { name: "Reference" });
        await expect(input).toHaveAccessibleDescription("Use the number on your receipt");
    }}
>
    <label>Reference <TextInput aria-describedby={hintId} /></label>
    <Hint id={hintId}>Use the number on your receipt</Hint>
</Story>
