<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Implant } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { implants = $bindable<Implant[]>([]) }: { implants: Implant[] } = $props();

  const fields: RecordField<keyof Implant>[] = [
    {
      key: 'description',
      kind: 'text',
      label: 'Description',
      validate: required('Enter the description')
    },
    { key: 'manufacturer', kind: 'text', label: 'Manufacturer' },
    { key: 'lotNumber', kind: 'text', label: 'Lot / Serial' },
    { key: 'site', kind: 'text', label: 'Site' }
  ];

  const blank: Implant = { description: '', manufacturer: '', lotNumber: '', site: '' };
</script>

<RecordList bind:records={implants} {fields} {blank} noun="implant" />
