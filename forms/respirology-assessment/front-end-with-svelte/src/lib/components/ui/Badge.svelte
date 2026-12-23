<script lang="ts">
  import type { MRCGrade } from '#lib/engine/types.js';
  import { mrcGradeName, mrcGradeColor } from '#lib/engine/utils.js';

  let {
    grade
  }: {
    grade: MRCGrade;
  } = $props();

  const colorClass = $derived(mrcGradeColor(grade));
  const label = $derived(mrcGradeName(grade));
</script>

<span class="inline-block rounded-full border px-4 py-1.5 text-sm font-bold {colorClass}">
  {label}
</span>
