<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestNav from "./NestNav.svelte";
    import Fixture from "./NestNavTestHost.svelte";
    const { Story } = defineMeta({
        title: "Headless/NestNav",
        component: NestNav,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <Fixture />
</Story>
