<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Collapsible from "./Collapsible.svelte";

    const { Story } = defineMeta({
        title: "Headless/Collapsible",
        component: Collapsible,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <p>Expandable content</p>
</Story>

<!-- A closed height that hydration never moves (tasks.md P96-T26): the summary is laid out as a block, never inline-flex. -->
<Story
    name="Closed height, English and Welsh"
    asChild
>
    <Collapsible summary="Show roadmap details">
        <p>More information</p>
    </Collapsible>
    <Collapsible
        summary="Dangos manylion y map ffordd a’r sefydliadau sy’n ei arwain"
        lang="cy"
    >
        <p lang="cy">Rhagor o wybodaeth</p>
    </Collapsible>
</Story>
