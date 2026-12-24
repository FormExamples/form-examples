<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Allergy, AllergySeverity } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { allergies = $bindable<Allergy[]>([]) }: { allergies: Allergy[] } = $props();

  const severityOptions: { value: AllergySeverity; label: string }[] = [
    { value: 'mild', label: 'Mild' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'anaphylaxis', label: 'Anaphylaxis' }
  ];

  const fields: RecordField<keyof Allergy>[] = [
    { key: 'allergen', kind: 'text', label: 'Allergen', validate: required('Enter the allergen') },
    { key: 'reaction', kind: 'text', label: 'Reaction' },
    {
      key: 'severity',
      kind: 'choice',
      label: 'Severity',
      options: [{ value: '', label: 'Not recorded' }, ...severityOptions]
    }
  ];

  const blank: Allergy = { allergen: '', reaction: '', severity: '' };
</script>

<RecordList bind:records={allergies} {fields} {blank} noun="allergy" />
