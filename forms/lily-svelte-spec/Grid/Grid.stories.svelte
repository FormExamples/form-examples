<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Grid from "./Grid.svelte";

    const { Story } = defineMeta({
        title: "Headless/Grid",
        component: Grid,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ columns: 3, gap: "1rem" }}
>
    <div>One</div>
    <div>Two</div>
    <div>Three</div>
</Story>

<!-- No style attribute: the layout is in data-columns and data-gap for the consumer's stylesheet, so the grid renders
     under a Content Security Policy without 'unsafe-inline' styles. Storybook ships no such stylesheet, so the items
     stack here; recipes/grid/without-style-attribute.html has the CSS. -->
<Story
    name="Without style attribute"
    args={{ inlineStyle: false, columns: "cards", gap: "md" }}
>
    <div>One</div>
    <div>Two</div>
    <div>Three</div>
</Story>

<!-- Columns by container width (recipes/grid/columns-by-container-width.html): one column, two from 36rem of the space
     the grid is given, three from 64rem. Storybook ships no such stylesheet, so the items stack here. -->
<Story
    name="Columns by container width"
    args={{ inlineStyle: false, columns: "by-width", gap: "md" }}
>
    <div>Online booking</div>
    <div>Repeat prescriptions</div>
    <div>Test results</div>
</Story>

<Story
    name="Two columns at most, equal rows"
    args={{
        inlineStyle: false,
        columns: "by-width",
        gap: "md",
        "data-max-columns": "2",
        "data-equal-rows": "",
    }}
>
    <div>Online booking</div>
    <div>Repeat prescriptions</div>
    <div>Test results</div>
</Story>

<!-- A long Welsh heading: every track is minmax(0, 1fr) and long words break, so it wraps at 320px. -->
<Story
    name="Long Welsh heading"
    args={{ inlineStyle: false, columns: "by-width", gap: "md" }}
>
    <div>
        <h3 lang="cy">Clinig brechu Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch</h3>
    </div>
    <div><h3>Repeat prescriptions</h3></div>
</Story>
