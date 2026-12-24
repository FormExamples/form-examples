<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Medication } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { medications = $bindable<Medication[]>([]) }: { medications: Medication[] } = $props();

  const fields: RecordField<keyof Medication>[] = [
    { key: 'name', kind: 'text', label: 'Name', validate: required('Enter the name') },
    { key: 'atcCode', kind: 'text', label: 'ATC code' },
    { key: 'dose', kind: 'text', label: 'Dose' },
    { key: 'frequency', kind: 'text', label: 'Frequency' },
    { key: 'route', kind: 'text', label: 'Route' }
  ];

  const blank: Medication = { name: '', atcCode: '', dose: '', frequency: '', route: '' };
</script>

<RecordList bind:records={medications} {fields} {blank} noun="medication" />
