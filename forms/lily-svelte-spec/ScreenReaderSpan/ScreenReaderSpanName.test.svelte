<script lang="ts">
    // Test harness: visible text, then hidden text that starts with a no-break space, as the docs write it (tasks.md
    // P96-T37, correcting P93-T5: a plain space before or inside the span is lost from the text Chromium exposes).
    import ScreenReaderSpan from "./ScreenReaderSpan.svelte";
</script>

<a href="/name">Change<ScreenReaderSpan>{"\u00a0"}name</ScreenReaderSpan></a>
<button type="button"
    >Revoke<ScreenReaderSpan>{"\u00a0"}Living room speaker</ScreenReaderSpan></button
>
