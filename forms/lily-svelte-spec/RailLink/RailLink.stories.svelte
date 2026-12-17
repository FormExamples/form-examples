<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RailLink from "./RailLink.svelte";
    const { Story } = defineMeta({
        title: "Headless/RailLink",
        component: RailLink,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <RailLink
        href="#roadmaps"
        label="Roadmaps"
        initials="Ro"
    />
</Story>
