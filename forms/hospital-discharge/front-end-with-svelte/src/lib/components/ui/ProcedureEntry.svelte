<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Procedure } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { procedures = $bindable<Procedure[]>([]) }: { procedures: Procedure[] } = $props();

  const fields: RecordField<keyof Procedure>[] = [
    {
      key: 'description',
      kind: 'text',
      label: 'Procedure description',
      hint: 'For example, Chest drain insertion',
      validate: required('Enter the procedure description')
    },
    { key: 'opcs4', kind: 'text', label: 'OPCS-4 code', hint: 'For example, T12.4' },
    { key: 'date', kind: 'date', label: 'Procedure date', badInputMessage: 'Enter a real date' },
    { key: 'performedBy', kind: 'text', label: 'Performed by' }
  ];

  const blank: Procedure = { description: '', opcs4: '', date: '', performedBy: '' };
</script>

<RecordList bind:records={procedures} {fields} {blank} noun="procedure" />
