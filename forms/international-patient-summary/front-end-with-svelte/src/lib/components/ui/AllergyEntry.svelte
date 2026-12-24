<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { Allergy, ClinicalSeverity, AllergyCriticality } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { allergies = $bindable<Allergy[]>([]) }: { allergies: Allergy[] } = $props();

  const severityOptions: { value: ClinicalSeverity; label: string }[] = [
    { value: 'mild', label: 'Mild' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'severe', label: 'Severe' }
  ];
  const criticalityOptions: { value: AllergyCriticality; label: string }[] = [
    { value: 'low', label: 'Low' },
    { value: 'high', label: 'High' },
    { value: 'unable-to-assess', label: 'Unable to assess' }
  ];

  const fields: RecordField<keyof Allergy>[] = [
    {
      key: 'substance',
      kind: 'text',
      label: 'Substance',
      validate: required('Enter the substance')
    },
    { key: 'reaction', kind: 'text', label: 'Reaction' },
    {
      key: 'severity',
      kind: 'choice',
      label: 'Severity',
      options: [{ value: '', label: 'Not recorded' }, ...severityOptions]
    },
    {
      key: 'criticality',
      kind: 'choice',
      label: 'Criticality',
      options: [{ value: '', label: 'Not recorded' }, ...criticalityOptions]
    }
  ];

  const blank: Allergy = { substance: '', reaction: '', severity: '', criticality: '' };
</script>

<RecordList bind:records={allergies} {fields} {blank} noun="allergy / intolerance" />
