<script lang="ts">
    // Test host: a parent that changes a Splitter's value from outside, as a saved width would.
    import Splitter from "./Splitter.svelte";
    let width = $state(256);
</script>

<button
    type="button"
    onclick={() => (width = 300)}>Restore</button
>
<Splitter
    label="Width"
    bind:value={width}
    min={208}
    max={400}
    unitSize={1}
/>
