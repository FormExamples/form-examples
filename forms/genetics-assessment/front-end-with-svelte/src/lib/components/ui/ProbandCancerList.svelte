<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { ProbandCancer } from '#lib/engine/types.js';
  import RecordList, { wholeNumber } from '#lib/components/ui/RecordList.svelte';

  let { cancers = $bindable<ProbandCancer[]>([]) }: { cancers: ProbandCancer[] } = $props();

  const fields: RecordField<keyof ProbandCancer>[] = [
    {
      key: 'type',
      kind: 'text',
      label: 'Type / site',
      validate: required('Enter the type / site')
    },
    {
      key: 'ageAtDiagnosis',
      kind: 'text',
      label: 'Age at diagnosis',
      validate: wholeNumber(0, 120),
      attributes: { inputmode: 'numeric' }
    },
    {
      key: 'bilateral',
      kind: 'choice',
      label: 'Bilateral',
      options: [
        { value: '', label: 'Not recorded' },
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' }
      ]
    },
    { key: 'treatment', kind: 'text', label: 'Treatment / notes' }
  ];

  const blank: ProbandCancer = { type: '', ageAtDiagnosis: null, bilateral: '', treatment: '' };
</script>

<RecordList bind:records={cancers} {fields} {blank} noun="cancer" />
