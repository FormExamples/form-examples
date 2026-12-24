<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Procedure } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { procedures = $bindable<Procedure[]>([]) }: { procedures: Procedure[] } = $props();

  const fields: RecordField<keyof Procedure>[] = [
    {
      key: 'description',
      kind: 'text',
      label: 'Procedure',
      validate: required('Enter the procedure')
    },
    { key: 'date', kind: 'date', label: 'Date', badInputMessage: 'Enter a real date' },
    { key: 'performer', kind: 'text', label: 'Performer / facility' }
  ];

  const blank: Procedure = { description: '', date: '', performer: '' };
</script>

<RecordList bind:records={procedures} {fields} {blank} noun="procedure" />
