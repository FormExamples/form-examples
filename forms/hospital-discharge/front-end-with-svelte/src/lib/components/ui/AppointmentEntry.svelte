<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { FollowupAppointment } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let {
    appointments = $bindable<FollowupAppointment[]>([])
  }: { appointments: FollowupAppointment[] } = $props();

  const fields: RecordField<keyof FollowupAppointment>[] = [
    {
      key: 'provider',
      kind: 'text',
      label: 'Provider or clinic',
      validate: required('Enter the provider or clinic')
    },
    { key: 'date', kind: 'date', label: 'Appointment date', badInputMessage: 'Enter a real date' },
    { key: 'location', kind: 'text', label: 'Location' },
    { key: 'purpose', kind: 'text', label: 'Purpose' }
  ];

  const blank: FollowupAppointment = { provider: '', date: '', location: '', purpose: '' };
</script>

<RecordList bind:records={appointments} {fields} {blank} noun="follow-up appointment" />
