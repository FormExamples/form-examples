<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Medication } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { medications = $bindable<Medication[]>([]) }: { medications: Medication[] } = $props();

  const fields: RecordField<keyof Medication>[] = [
    {
      key: 'name',
      kind: 'text',
      label: 'Medication name',
      hint: 'For example, Amoxicillin',
      validate: required('Enter the medication name')
    },
    { key: 'dose', kind: 'text', label: 'Dose', hint: 'For example, 500 mg' },
    { key: 'route', kind: 'text', label: 'Route', hint: 'For example, PO' },
    { key: 'frequency', kind: 'text', label: 'Frequency', hint: 'For example, TDS' },
    { key: 'duration', kind: 'text', label: 'Duration', hint: 'For example, 7 days' },
    {
      key: 'status',
      kind: 'choice',
      label: 'Medication status',
      options: [
        { value: '', label: 'Not recorded' },
        { value: 'new', label: 'New' },
        { value: 'changed', label: 'Changed' },
        { value: 'unchanged', label: 'Unchanged' },
        { value: 'stopped', label: 'Stopped' }
      ]
    },
    { key: 'indication', kind: 'text', label: 'Indication', hint: 'For example, Pneumonia' }
  ];

  const blank: Medication = {
    name: '',
    dose: '',
    route: '',
    frequency: '',
    duration: '',
    status: '',
    indication: ''
  };
</script>

<RecordList bind:records={medications} {fields} {blank} noun="medication" />
