<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Supplement } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let {
    supplements = $bindable<Supplement[]>([]),
    noun = 'supplement'
  }: { supplements: Supplement[]; noun?: string } = $props();

  const fields: RecordField<keyof Supplement>[] = [
    { key: 'name', kind: 'text', label: 'Name', validate: required('Enter the name') },
    { key: 'dose', kind: 'text', label: 'Dose' },
    { key: 'frequency', kind: 'text', label: 'Frequency' }
  ];

  const blank: Supplement = { name: '', dose: '', frequency: '' };
</script>

<RecordList bind:records={supplements} {fields} {blank} {noun} />
