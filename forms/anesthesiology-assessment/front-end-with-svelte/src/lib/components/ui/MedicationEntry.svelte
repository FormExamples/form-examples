<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Medication } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { medications = $bindable<Medication[]>([]) }: { medications: Medication[] } = $props();

  const routeOptions = [
    { value: 'oral', label: 'Oral' },
    { value: 'iv', label: 'IV' },
    { value: 'sc', label: 'SC' },
    { value: 'im', label: 'IM' },
    { value: 'inhaled', label: 'Inhaled' },
    { value: 'topical', label: 'Topical' },
    { value: 'other', label: 'Other' }
  ];

  const fields: RecordField<keyof Medication>[] = [
    {
      key: 'name',
      kind: 'text',
      label: 'Medication name',
      validate: required('Enter the medication name')
    },
    { key: 'dose', kind: 'text', label: 'Dose' },
    { key: 'frequency', kind: 'text', label: 'Frequency' },
    {
      key: 'route',
      kind: 'choice',
      label: 'Route',
      options: [{ value: '', label: 'Not recorded' }, ...routeOptions]
    }
  ];

  const blank: Medication = { name: '', dose: '', frequency: '', route: '' };
</script>

<RecordList bind:records={medications} {fields} {blank} noun="medication" />
