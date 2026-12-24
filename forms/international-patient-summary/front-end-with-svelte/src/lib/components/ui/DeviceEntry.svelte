<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Device } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { devices = $bindable<Device[]>([]) }: { devices: Device[] } = $props();

  const fields: RecordField<keyof Device>[] = [
    {
      key: 'description',
      kind: 'text',
      label: 'Description',
      validate: required('Enter the description')
    },
    { key: 'udi', kind: 'text', label: 'UDI' },
    {
      key: 'implantDate',
      kind: 'date',
      label: 'Implant date',
      badInputMessage: 'Enter a real date'
    }
  ];

  const blank: Device = { description: '', udi: '', implantDate: '' };
</script>

<RecordList bind:records={devices} {fields} {blank} noun="device / implant" />
