<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Specimen } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { specimens = $bindable<Specimen[]>([]) }: { specimens: Specimen[] } = $props();

  const fields: RecordField<keyof Specimen>[] = [
    {
      key: 'description',
      kind: 'text',
      label: 'Description',
      validate: required('Enter the description')
    },
    { key: 'site', kind: 'text', label: 'Site' },
    { key: 'disposition', kind: 'text', label: 'Disposition' }
  ];

  const blank: Specimen = { description: '', site: '', disposition: '' };
</script>

<RecordList bind:records={specimens} {fields} {blank} noun="specimen" />
