<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { OphthalmicAllergy, AllergySeverity } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { allergies = $bindable<OphthalmicAllergy[]>([]) }: { allergies: OphthalmicAllergy[] } =
    $props();

  const severityOptions: { value: AllergySeverity; label: string }[] = [
    { value: 'mild', label: 'Mild' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'anaphylaxis', label: 'Anaphylaxis' }
  ];

  const fields: RecordField<keyof OphthalmicAllergy>[] = [
    { key: 'allergen', kind: 'text', label: 'Allergen', validate: required('Enter the allergen') },
    { key: 'reaction', kind: 'text', label: 'Reaction' },
    {
      key: 'severity',
      kind: 'choice',
      label: 'Severity',
      options: [{ value: '', label: 'Not recorded' }, ...severityOptions]
    }
  ];

  const blank: OphthalmicAllergy = { allergen: '', reaction: '', severity: '' };
</script>

<RecordList bind:records={allergies} {fields} {blank} noun="allergy" />
