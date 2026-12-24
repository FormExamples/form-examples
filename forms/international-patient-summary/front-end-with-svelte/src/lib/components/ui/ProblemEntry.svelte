<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Problem, ProblemStatus } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { problems = $bindable<Problem[]>([]) }: { problems: Problem[] } = $props();

  const statusOptions: { value: ProblemStatus; label: string }[] = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'resolved', label: 'Resolved' }
  ];

  const fields: RecordField<keyof Problem>[] = [
    {
      key: 'description',
      kind: 'text',
      label: 'Description',
      validate: required('Enter the description')
    },
    { key: 'icd10Code', kind: 'text', label: 'ICD-10 code' },
    { key: 'onsetDate', kind: 'date', label: 'Onset date', badInputMessage: 'Enter a real date' },
    {
      key: 'status',
      kind: 'choice',
      label: 'Status',
      options: [{ value: '', label: 'Not recorded' }, ...statusOptions]
    }
  ];

  const blank: Problem = { description: '', icd10Code: '', onsetDate: '', status: '' };
</script>

<RecordList bind:records={problems} {fields} {blank} noun="problem" />
