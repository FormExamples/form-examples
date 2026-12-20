<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Skeleton from "./Skeleton.svelte";
    import ScreenReaderSpan from "../ScreenReaderSpan/ScreenReaderSpan.svelte";

    const { Story } = defineMeta({
        title: "Headless/Skeleton",
        component: Skeleton,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <div style="width:200px;height:20px"></div>
</Story>

<!-- A loading list with one status message (tasks.md P96-T25; recipe skeleton/loading-list). The placeholders are hidden
     from screen readers; the one live line says the list is loading, once. -->
<Story
    name="Loading list"
    tags={["!dev"]}
>
    <div data-columns="3">
        <ScreenReaderSpan role="status">Loading roadmaps.</ScreenReaderSpan>
        <ul aria-hidden="true">
            {#each [1, 2, 3] as n (n)}
                <li>
                    <Skeleton data-shape="title" />
                    <Skeleton data-shape="line" />
                </li>
            {/each}
        </ul>
    </div>
</Story>
