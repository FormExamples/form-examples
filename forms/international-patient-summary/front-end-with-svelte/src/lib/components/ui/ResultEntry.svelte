<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Result, ResultInterpretation } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { results = $bindable<Result[]>([]) }: { results: Result[] } = $props();

  const interpretationOptions: { value: ResultInterpretation; label: string }[] = [
    { value: 'low', label: 'Low' },
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' }
  ];

  const fields: RecordField<keyof Result>[] = [
    { key: 'testName', kind: 'text', label: 'Test', validate: required('Enter the test') },
    { key: 'value', kind: 'text', label: 'Value' },
    { key: 'unit', kind: 'text', label: 'Unit' },
    {
      key: 'interpretation',
      kind: 'choice',
      label: 'Interpretation',
      options: [{ value: '', label: 'Not recorded' }, ...interpretationOptions]
    },
    { key: 'date', kind: 'date', label: 'Date', badInputMessage: 'Enter a real date' }
  ];

  const blank: Result = { testName: '', value: '', unit: '', interpretation: '', date: '' };
</script>

<RecordList bind:records={results} {fields} {blank} noun="result" />
