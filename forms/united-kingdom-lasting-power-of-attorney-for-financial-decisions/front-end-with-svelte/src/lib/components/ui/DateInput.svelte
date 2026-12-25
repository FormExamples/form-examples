<script lang="ts">
  // DateInput — Lily Svelte headless contract (date-input).
  let {
    value = $bindable(''),
    id = undefined,
    label
  }: {
    value: string;
    id?: string;
    label: string;
  } = $props();
</script>

<input type="date" {id} aria-label={label} bind:value class="date-input" />
