<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestListItem from "./NestListItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/NestListItem",
        component: NestListItem,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <NestListItem value="electronics"><a href="#cameras">Cameras</a></NestListItem>
</Story>
