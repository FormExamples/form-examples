<script lang="ts">
  import type { MECCategory, MECStatus } from '#lib/engine/types.js';
  import { mecCategoryLabel, mecClassColor } from '#lib/engine/utils.js';

  let {
    grade,
    status = 'final'
  }: {
    grade: MECCategory | null;
    status?: MECStatus;
  } = $props();

  const colorClass = $derived(mecClassColor(grade));
  const label = $derived(mecCategoryLabel(grade, status));
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
