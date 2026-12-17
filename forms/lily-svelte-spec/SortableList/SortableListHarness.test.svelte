<script lang="ts">
    import SortableList from "./SortableList.svelte";
    import SortableListItem from "../SortableListItem/SortableListItem.svelte";
    let {
        mode = "list",
        onMoveUp = undefined,
        onMoveDown = undefined,
        onMoveFirst = undefined,
        onMoveLast = undefined,
        moveFirstLabel = undefined,
        moveLastLabel = undefined,
    }: {
        mode?: string;
        onMoveUp?: () => void;
        onMoveDown?: () => void;
        onMoveFirst?: () => void;
        onMoveLast?: () => void;
        moveFirstLabel?: string;
        moveLastLabel?: string;
    } = $props();
</script>

{#if mode === "list"}
    <SortableList
        label="Priorities"
        class="extra"
    >
        <SortableListItem
            moveUpLabel="Move Milk up"
            moveDownLabel="Move Milk down">Milk</SortableListItem
        >
        <SortableListItem
            moveUpLabel="Move Eggs up"
            moveDownLabel="Move Eggs down">Eggs</SortableListItem
        >
    </SortableList>
{:else}
    <ul>
        <SortableListItem
            moveUpLabel="Move Milk up"
            moveDownLabel="Move Milk down"
            first={mode === "ends"}
            last={mode === "ends"}
            {moveFirstLabel}
            {moveLastLabel}
            {onMoveUp}
            {onMoveDown}
            {onMoveFirst}
            {onMoveLast}>Milk</SortableListItem
        >
    </ul>
{/if}
