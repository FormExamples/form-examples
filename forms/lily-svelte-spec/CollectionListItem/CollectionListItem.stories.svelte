<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CollectionListItem from "./CollectionListItem.svelte";

    const { Story } = defineMeta({
        title: "Headless/CollectionListItem",
        component: CollectionListItem,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{
        heading: "My article",
        meta: "March 2026",
        description: "A short summary of the article.",
        href: "/articles/my-article",
    }}
/>

<!-- P83-T1: the whole-item link. In a list styled by a Lily theme, the whole item is the link's target. -->
<Story
    name="Whole item link"
    args={{
        heading: "Children's routine immunisations, morning",
        meta: "8am to 5pm",
        description: "Four Elms Medical Centre",
        href: "/sessions/2026-12-15-morning",
        wholeItemLink: true,
    }}
/>
