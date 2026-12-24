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
    { key: 'reason', kind: 'text', label: 'Reason' }
  ];

  const blank: Medication = { name: '', reason: '' };
</script>

<RecordList bind:records={medications} {fields} {blank} noun="medication" />
