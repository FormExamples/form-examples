<script lang="ts">
    // Test harness: visible text, a literal space, then hidden text, as the docs write it (tasks.md P93-T5).
    import ScreenReaderSpan from "./ScreenReaderSpan.svelte";
</script>

<a href="/name">Change{" "}<ScreenReaderSpan>name</ScreenReaderSpan></a>
<button type="button">Revoke{" "}<ScreenReaderSpan>Living room speaker</ScreenReaderSpan></button>
