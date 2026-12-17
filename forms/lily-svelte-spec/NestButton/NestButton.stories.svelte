<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestButton from "./NestButton.svelte";
    const { Story } = defineMeta({
        title: "Headless/NestButton",
        component: NestButton,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <NestButton>Electronics</NestButton>
</Story>
