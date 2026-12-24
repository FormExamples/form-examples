<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Lesion } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { lesions = $bindable<Lesion[]>([]) }: { lesions: Lesion[] } = $props();

  const fields: RecordField<keyof Lesion>[] = [
    { key: 'site', kind: 'text', label: 'Site', validate: required('Enter the site') },
    { key: 'type', kind: 'text', label: 'Type' },
    { key: 'size', kind: 'text', label: 'Size' },
    { key: 'description', kind: 'text', label: 'Description' }
  ];

  const blank: Lesion = { site: '', type: '', size: '', description: '' };
</script>

<RecordList bind:records={lesions} {fields} {blank} noun="lesion" />
