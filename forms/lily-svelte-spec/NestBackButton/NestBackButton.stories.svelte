<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestBackButton from "./NestBackButton.svelte";
    const { Story } = defineMeta({
        title: "Headless/NestBackButton",
        component: NestBackButton,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <NestBackButton>All departments</NestBackButton>
</Story>
