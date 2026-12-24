<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { RelativeCancer } from '#lib/engine/types.js';
  import RecordList, { wholeNumber } from '#lib/components/ui/RecordList.svelte';

  let { cancers = $bindable<RelativeCancer[]>([]) }: { cancers: RelativeCancer[] } = $props();

  const fields: RecordField<keyof RelativeCancer>[] = [
    {
      key: 'type',
      kind: 'text',
      label: 'Cancer type',
      hint: 'For example, Breast',
      validate: required('Enter the cancer type')
    },
    {
      key: 'ageAtDiagnosis',
      kind: 'text',
      label: 'Age at diagnosis',
      validate: wholeNumber(0, 120),
      attributes: { inputmode: 'numeric' }
    }
  ];

  const blank: RelativeCancer = { type: '', ageAtDiagnosis: null };
</script>

<RecordList bind:records={cancers} {fields} {blank} noun="cancer to this relative" />
