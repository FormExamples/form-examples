<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Splitter from "./Splitter.svelte";

    const { Story } = defineMeta({
        title: "Headless/Splitter",
        component: Splitter,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Splitter" }}
/>

<!-- A resizable sidebar in CSS pixels (recipes/splitter/static-and-resizable-split.html): the app copies the value to
     --split-start on the layout through the CSSOM. For a split that never moves, use the recipe's static split. -->
<Story
    name="Resizable sidebar"
    args={{ label: "Resize the roadmap sections", unitSize: 1, min: 208, max: 480, value: 256 }}
/>
