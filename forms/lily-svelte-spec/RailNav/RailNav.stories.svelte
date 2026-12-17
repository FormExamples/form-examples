<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RailNav from "./RailNav.svelte";
    const { Story } = defineMeta({
        title: "Headless/RailNav",
        component: RailNav,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <RailNav
        label="Main"
        expandLabel="Expand navigation"
        collapseLabel="Collapse navigation"
    >
        <span>RailNav example</span>
    </RailNav>
</Story>
