<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { MedicationItem } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { medications = $bindable<MedicationItem[]>([]) }: { medications: MedicationItem[] } =
    $props();

  const fields: RecordField<keyof MedicationItem>[] = [
    {
      key: 'name',
      kind: 'text',
      label: 'Medication name',
      validate: required('Enter the medication name')
    },
    { key: 'dose', kind: 'text', label: 'Dose' },
    { key: 'frequency', kind: 'text', label: 'Frequency' },
    { key: 'indication', kind: 'text', label: 'Indication' }
  ];

  const blank: MedicationItem = { name: '', dose: '', frequency: '', indication: '' };
</script>

<RecordList bind:records={medications} {fields} {blank} noun="medication" />
