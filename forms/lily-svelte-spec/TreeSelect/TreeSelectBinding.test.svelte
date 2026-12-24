<script lang="ts">
    import TreeSelect from "./TreeSelect.svelte";
    let { disabled = false }: { disabled?: boolean } = $props();
    let expanded = $state(true);
</script>

<TreeSelect
    label="Departments"
    multiple
    bind:expanded
    {disabled}
>
    <ul
        role="tree"
        aria-label="Departments"
    >
        <li
            role="treeitem"
            tabindex="-1"
            aria-selected="false"
        >
            Books
        </li>
    </ul>
</TreeSelect>
<output>{expanded ? "open" : "closed"}</output>
