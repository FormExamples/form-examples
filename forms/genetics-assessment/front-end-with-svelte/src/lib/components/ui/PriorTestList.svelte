<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { PriorTestRecord } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { tests = $bindable<PriorTestRecord[]>([]) }: { tests: PriorTestRecord[] } = $props();

  const fields: RecordField<keyof PriorTestRecord>[] = [
    {
      key: 'testName',
      kind: 'text',
      label: 'Test name',
      hint: 'For example, BRCA1/2 panel',
      validate: required('Enter the test name')
    },
    { key: 'laboratory', kind: 'text', label: 'Laboratory' },
    { key: 'testDate', kind: 'date', label: 'Test date', badInputMessage: 'Enter a real date' },
    {
      key: 'resultSummary',
      kind: 'text',
      label: 'Result summary',
      hint: 'For example, No pathogenic variant identified'
    }
  ];

  const blank: PriorTestRecord = { testName: '', laboratory: '', testDate: '', resultSummary: '' };
</script>

<RecordList bind:records={tests} {fields} {blank} noun="prior test" />
