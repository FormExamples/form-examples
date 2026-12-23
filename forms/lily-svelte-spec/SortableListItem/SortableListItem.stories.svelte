<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SortableListItem from "./SortableListItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/SortableListItem",
        component: SortableListItem,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <ol>
        <SortableListItem
            moveUpLabel="Move Milk up"
            moveDownLabel="Move Milk down"
            first
            last>Milk</SortableListItem
        >
    </ol>
</Story>
