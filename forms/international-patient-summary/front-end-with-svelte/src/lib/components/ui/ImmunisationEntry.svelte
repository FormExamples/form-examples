<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Immunisation } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { immunisations = $bindable<Immunisation[]>([]) }: { immunisations: Immunisation[] } =
    $props();

  const fields: RecordField<keyof Immunisation>[] = [
    { key: 'vaccine', kind: 'text', label: 'Vaccine', validate: required('Enter the vaccine') },
    { key: 'date', kind: 'date', label: 'Date administered', badInputMessage: 'Enter a real date' },
    { key: 'lotNumber', kind: 'text', label: 'Lot number' }
  ];

  const blank: Immunisation = { vaccine: '', date: '', lotNumber: '' };
</script>

<RecordList bind:records={immunisations} {fields} {blank} noun="immunisation" />
