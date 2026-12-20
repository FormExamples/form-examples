<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Container from "./Container.svelte";

    const { Story } = defineMeta({
        title: "Headless/Container",
        component: Container,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
></Story>

<!-- An inset panel (recipes/flex-stack/stack-cluster-inset.html): data-inset names the theme's spacing step that the
     consumer's stylesheet applies on every side. -->
<Story
    name="Inset"
    args={{ "data-inset": "md" }}
>
    <p>Invitations expire after seven days.</p>
</Story>
