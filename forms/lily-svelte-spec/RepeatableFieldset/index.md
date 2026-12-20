# RepeatableFieldset

Use `bind:items` to let a person add or remove groups of related fields. Return a fresh object from `newItem` to preserve each row’s identity. Primitive values use their position as the key.

Adding focuses the first available control in the new row. Removing returns focus to the Add button. The remove buttons disappear at `min`, and the Add button is disabled at `max`.

Use `addedLabel` and `removedLabel` for localized status messages. These functions receive a number starting at 1. The `onAdd` and `onRemove` callbacks receive an index starting at 0.

## Usage

```svelte
<script lang="ts">
  import RepeatableFieldset from "./RepeatableFieldset.svelte";
  let items = $state([{ name: "" }]);
</script>

<RepeatableFieldset
  legend="Medicines"
  bind:items
  newItem={() => ({ name: "" })}
  itemLegend={(n) => `Medicine ${n}`}
  addLabel="Add another medicine"
  removeLabel={(n) => `Remove medicine ${n}`}
  addedLabel={(n) => `Medicine ${n} added`}
  removedLabel={(n) => `Medicine ${n} removed`}
>
  {#snippet item(medicine, index)}
    <label
      >Name <input
        bind:value={medicine.name}
        name={`medicine-${index}`}
      /></label
    >
  {/snippet}
</RepeatableFieldset>
```
