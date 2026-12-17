<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestList from "./NestList.svelte";
    const { Story } = defineMeta({
        title: "Headless/NestList",
        component: NestList,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <NestList label="Electronics"><li>Cameras</li></NestList>
</Story>
