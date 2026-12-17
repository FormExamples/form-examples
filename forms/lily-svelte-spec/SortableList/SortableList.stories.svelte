<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SortableList from "./SortableList.svelte";
    import SortableListItem from "../SortableListItem/SortableListItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/SortableList",
        component: SortableList,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <SortableList label="Your priorities, most important first">
        <SortableListItem
            moveUpLabel="Move Milk up"
            moveDownLabel="Move Milk down"
            first>Milk</SortableListItem
        >
        <SortableListItem
            moveUpLabel="Move Eggs up"
            moveDownLabel="Move Eggs down"
            last>Eggs</SortableListItem
        >
    </SortableList>
</Story>
