<script lang="ts">
    import Tooltip from "./Tooltip.svelte";

    let { triggerId = "save" }: { triggerId?: string } = $props();
</script>

<button
    type="button"
    id="save"
    aria-describedby="save-tip">Save</button
>
<Tooltip
    id="save-tip"
    label="Save the draft"
    {triggerId}
/>
