<script lang="ts">
  // Repeating-list editor for the Health Action Plan: each row captures an
  // action, its owner, and a due date.
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { HealthActionItem } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { actions = $bindable<HealthActionItem[]>([]) }: { actions?: HealthActionItem[] } = $props();

  const fields: RecordField<keyof HealthActionItem>[] = [
    {
      key: 'action',
      kind: 'text',
      label: 'Action',
      hint: 'For example, Refer to dietitian',
      validate: required('Enter the action')
    },
    { key: 'owner', kind: 'text', label: 'Owner', hint: 'For example, GP, carer' },
    { key: 'dueDate', kind: 'date', label: 'Due date', badInputMessage: 'Enter a real date' }
  ];

  const blank: HealthActionItem = { action: '', owner: '', dueDate: '' };
</script>

<RecordList bind:records={actions} {fields} {blank} noun="health action" />
