<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { TravelEntry } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { entries = $bindable<TravelEntry[]>([]) }: { entries: TravelEntry[] } = $props();

  const fields: RecordField<keyof TravelEntry>[] = [
    {
      key: 'country',
      kind: 'text',
      label: 'Country / region',
      validate: required('Enter the country / region')
    },
    { key: 'returnDate', kind: 'date', label: 'Return date', badInputMessage: 'Enter a real date' },
    { key: 'duration', kind: 'text', label: 'Duration', hint: 'For example, 2 weeks' }
  ];

  const blank: TravelEntry = { country: '', returnDate: '', duration: '' };
</script>

<RecordList bind:records={entries} {fields} {blank} noun="travel entry" />
