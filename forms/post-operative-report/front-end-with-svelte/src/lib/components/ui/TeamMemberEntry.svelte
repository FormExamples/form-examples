<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { TeamMember } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { members = $bindable<TeamMember[]>([]) }: { members: TeamMember[] } = $props();

  const fields: RecordField<keyof TeamMember>[] = [
    { key: 'name', kind: 'text', label: 'Name', validate: required('Enter the name') },
    { key: 'role', kind: 'text', label: 'Role' },
    { key: 'grade', kind: 'text', label: 'Grade' }
  ];

  const blank: TeamMember = { name: '', role: '', grade: '' };
</script>

<RecordList bind:records={members} {fields} {blank} noun="team member" />
