<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Photo } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { photos = $bindable<Photo[]>([]) }: { photos: Photo[] } = $props();

  const fields: RecordField<keyof Photo>[] = [
    { key: 'site', kind: 'text', label: 'Site', validate: required('Enter the site') },
    { key: 'date', kind: 'date', label: 'Date', badInputMessage: 'Enter a real date' },
    { key: 'reference', kind: 'text', label: 'Reference / filename' }
  ];

  const blank: Photo = { site: '', date: '', reference: '' };
</script>

<RecordList bind:records={photos} {fields} {blank} noun="photograph" />
