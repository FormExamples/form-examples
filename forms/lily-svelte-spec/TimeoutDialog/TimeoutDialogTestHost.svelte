<script lang="ts">
    // Test host: a parent that binds open, as a session-timeout warning does (P0, 2026-12-15).
    import TimeoutDialog from "./TimeoutDialog.svelte";
    let open = $state(true);
</script>

<output data-testid="parent-open">{open}</output>
<button
    type="button"
    onclick={() => (open = true)}>warn</button
>
<TimeoutDialog
    label="Session about to expire"
    bind:open><p>Soon</p></TimeoutDialog
>
