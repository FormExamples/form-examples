<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { PreviousOperation } from '#lib/engine/types.js';
  import RecordList, { wholeNumber } from '#lib/components/ui/RecordList.svelte';

  let { operations = $bindable<PreviousOperation[]>([]) }: { operations: PreviousOperation[] } =
    $props();

  const typeOptions = [
    { value: 'general', label: 'General' },
    { value: 'regional', label: 'Regional' },
    { value: 'sedation', label: 'Sedation' },
    { value: 'local', label: 'Local' },
    { value: 'unknown', label: 'Unknown' }
  ];

  const fields: RecordField<keyof PreviousOperation>[] = [
    {
      key: 'procedureName',
      kind: 'text',
      label: 'Procedure',
      validate: required('Enter the procedure')
    },
    {
      key: 'year',
      kind: 'text',
      label: 'Year',
      validate: wholeNumber(1900, 2100),
      attributes: { inputmode: 'numeric' }
    },
    {
      key: 'anaesthesiaType',
      kind: 'choice',
      label: 'Anaesthesia type',
      options: [{ value: '', label: 'Not recorded' }, ...typeOptions]
    }
  ];

  const blank: PreviousOperation = { procedureName: '', year: null, anaesthesiaType: '' };
</script>

<RecordList bind:records={operations} {fields} {blank} noun="previous operation" />
