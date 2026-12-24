<script lang="ts">
  // TextInput — Lily Svelte headless contract.
  let {
    value = $bindable(''),
    placeholder = '',
    type = 'text',
    id = undefined,
    label
  }: {
    value: string;
    placeholder?: string;
    type?: 'text' | 'email' | 'tel';
    id?: string;
    label: string;
  } = $props();

  const inputClass = $derived.by(() => {
    switch (type) {
      case 'email':
        return 'email-input';
      case 'tel':
        return 'tel-input';
      default:
        return 'text-input';
    }
  });
</script>

<input {type} {id} {placeholder} aria-label={label} bind:value class={inputClass} />
