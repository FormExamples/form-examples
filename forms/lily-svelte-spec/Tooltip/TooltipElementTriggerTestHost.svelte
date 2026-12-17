<script lang="ts">
    // A trigger with no id, passed to the tooltip as an element through bind:this (tasks.md P85-T10).
    import Tooltip from "./Tooltip.svelte";

    let { triggerId = undefined }: { triggerId?: string } = $props();
    let button: HTMLButtonElement | undefined = $state();
</script>

<button
    type="button"
    bind:this={button}
    aria-describedby="publish-tip">Publish</button
>
<Tooltip
    id="publish-tip"
    label="Publish to the public site"
    trigger={button}
    {triggerId}
/>
