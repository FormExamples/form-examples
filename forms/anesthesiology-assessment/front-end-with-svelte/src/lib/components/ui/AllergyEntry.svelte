<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Allergy } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { allergies = $bindable<Allergy[]>([]) }: { allergies: Allergy[] } = $props();

  const typeOptions = [
    { value: 'drug', label: 'Drug' },
    { value: 'latex', label: 'Latex' },
    { value: 'food', label: 'Food' },
    { value: 'environmental', label: 'Environmental' }
  ];

  const severityOptions = [
    { value: 'mild', label: 'Mild' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'severe', label: 'Severe' },
    { value: 'anaphylaxis', label: 'Anaphylaxis' }
  ];

  const fields: RecordField<keyof Allergy>[] = [
    { key: 'allergen', kind: 'text', label: 'Allergen', validate: required('Enter the allergen') },
    {
      key: 'type',
      kind: 'choice',
      label: 'Type',
      options: [{ value: '', label: 'Not recorded' }, ...typeOptions]
    },
    { key: 'reaction', kind: 'text', label: 'Reaction' },
    {
      key: 'severity',
      kind: 'choice',
      label: 'Severity',
      options: [{ value: '', label: 'Not recorded' }, ...severityOptions]
    }
  ];

  const blank: Allergy = { allergen: '', type: '', reaction: '', severity: '' };
</script>

<RecordList bind:records={allergies} {fields} {blank} noun="allergy" />
