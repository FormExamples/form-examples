<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Complication } from '#lib/engine/types.js';
  import { clavienDindoRules } from '#lib/engine/clavien-dindo-rules.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { complications = $bindable<Complication[]>([]) }: { complications: Complication[] } =
    $props();

  const gradeOptions = clavienDindoRules.map((r) => ({
    value: r.grade,
    label: `${r.label} — ${r.shortLabel}`
  }));

  const fields: RecordField<keyof Complication>[] = [
    {
      key: 'description',
      kind: 'text',
      label: 'Description',
      validate: required('Enter the description')
    },
    {
      key: 'grade',
      kind: 'choice',
      label: 'Clavien-Dindo grade',
      options: [{ value: '', label: 'Not recorded' }, ...gradeOptions]
    },
    { key: 'interventionRequired', kind: 'text', label: 'Intervention' },
    { key: 'timing', kind: 'text', label: 'Timing', hint: 'For example, POD 2' }
  ];

  const blank: Complication = { description: '', grade: '', interventionRequired: '', timing: '' };
</script>

<RecordList bind:records={complications} {fields} {blank} noun="complication" />
