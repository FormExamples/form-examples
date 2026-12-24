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
      validate: required('Enter the medication name')
    },
    { key: 'dose', kind: 'text', label: 'Dose' },
    { key: 'frequency', kind: 'text', label: 'Frequency' },
    { key: 'prescriber', kind: 'text', label: 'Prescriber' }
  ];

  const blank: Medication = { name: '', dose: '', frequency: '', prescriber: '' };
</script>

<RecordList bind:records={medications} {fields} {blank} noun="medication" />
