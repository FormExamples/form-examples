<script lang="ts">
    import TreeList from "./TreeList.svelte";
    import TreeListItem from "../TreeListItem/TreeListItem.svelte";
</script>

<TreeList label="Files">
    <TreeListItem
        label="Reports"
        expanded
    >
        <TreeList label="Reports">
            <TreeListItem label="January">January</TreeListItem>
        </TreeList>
    </TreeListItem>
    <TreeListItem label="Letters">Letters</TreeListItem>
</TreeList>
