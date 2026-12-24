<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Diagnosis } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { diagnoses = $bindable<Diagnosis[]>([]) }: { diagnoses: Diagnosis[] } = $props();

  const fields: RecordField<keyof Diagnosis>[] = [
    {
      key: 'description',
      kind: 'text',
      label: 'Diagnosis description',
      hint: 'For example, Community-acquired pneumonia',
      validate: required('Enter the diagnosis description')
    },
    {
      key: 'type',
      kind: 'choice',
      label: 'Diagnosis type',
      options: [
        { value: '', label: 'Not recorded' },
        { value: 'primary', label: 'Primary' },
        { value: 'secondary', label: 'Secondary' }
      ]
    },
    { key: 'icd10', kind: 'text', label: 'ICD-10 code', hint: 'For example, J18.9' }
  ];

  const blank: Diagnosis = { description: '', icd10: '', type: '' };
</script>

<RecordList bind:records={diagnoses} {fields} {blank} noun="diagnosis" />
