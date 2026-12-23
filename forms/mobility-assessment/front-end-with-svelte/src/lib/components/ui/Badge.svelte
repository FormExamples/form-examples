<script lang="ts">
  import { tinettiCategoryColor } from '#lib/engine/utils.js';

  let {
    category
  }: {
    category: string;
  } = $props();

  const colorClass = $derived(tinettiCategoryColor(category));
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {category || 'Incomplete'}
</span>
