<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Medication } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let {
    medications = $bindable<Medication[]>([]),
    noun = 'medication'
  }: { medications: Medication[]; noun?: string } = $props();

  const fields: RecordField<keyof Medication>[] = [
    { key: 'name', kind: 'text', label: 'Name', validate: required('Enter the name') },
    { key: 'dose', kind: 'text', label: 'Dose' },
    { key: 'route', kind: 'text', label: 'Route' },
    { key: 'frequency', kind: 'text', label: 'Frequency' },
    { key: 'indication', kind: 'text', label: 'Indication' }
  ];

  const blank: Medication = { name: '', dose: '', route: '', frequency: '', indication: '' };
</script>

<RecordList bind:records={medications} {fields} {blank} {noun} />
