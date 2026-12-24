<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Allergy, AllergySeverity, AllergyType } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { allergies = $bindable<Allergy[]>([]) }: { allergies: Allergy[] } = $props();

  const severityOptions: { value: AllergySeverity; label: string }[] = [
    { value: 'mild', label: 'Mild' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'anaphylaxis', label: 'Anaphylaxis' }
  ];

  const typeOptions: { value: AllergyType; label: string }[] = [
    { value: 'drug', label: 'Drug' },
    { value: 'food', label: 'Food' },
    { value: 'environmental', label: 'Environmental' },
    { value: 'latex', label: 'Latex' },
    { value: 'other', label: 'Other' }
  ];

  const fields: RecordField<keyof Allergy>[] = [
    { key: 'allergen', kind: 'text', label: 'Allergen', validate: required('Enter the allergen') },
    {
      key: 'allergyType',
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

  const blank: Allergy = { allergen: '', allergyType: '', reaction: '', severity: '' };
</script>

<RecordList bind:records={allergies} {fields} {blank} noun="allergy" />
