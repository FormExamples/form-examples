<script lang="ts">
    // bind:checked on CheckListItem, both ways (tasks.md P96-T30).
    import CheckListItem from "./CheckListItem.svelte";
    let { initial = false }: { initial?: boolean } = $props();
    // svelte-ignore state_referenced_locally
    let checked = $state(initial);
</script>

<ol>
    <CheckListItem bind:checked>Cardiac care</CheckListItem>
</ol>
<p id="bound">{checked ? "on" : "off"}</p>
<button
    type="button"
    onclick={() => (checked = !checked)}>Flip</button
>
