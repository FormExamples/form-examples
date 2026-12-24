<script lang="ts">
  import { required, type RecordField } from '@lilydesignsystem/svelte-record-editor';
  import type { AllergyItem, AllergyReactionSeverity } from '#lib/engine/types.js';
  import RecordList from '#lib/components/ui/RecordList.svelte';

  let { allergies = $bindable<AllergyItem[]>([]) }: { allergies: AllergyItem[] } = $props();

  const severityOptions: { value: AllergyReactionSeverity; label: string }[] = [
    { value: 'mild', label: 'Mild' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'severe', label: 'Severe' },
    { value: 'anaphylaxis', label: 'Anaphylaxis' }
  ];

  const fields: RecordField<keyof AllergyItem>[] = [
    { key: 'allergen', kind: 'text', label: 'Allergen', validate: required('Enter the allergen') },
    { key: 'reactionType', kind: 'text', label: 'Reaction type' },
    {
      key: 'severity',
      kind: 'choice',
      label: 'Severity',
      options: [{ value: '', label: 'Not recorded' }, ...severityOptions]
    },
    { key: 'timing', kind: 'text', label: 'Timing', hint: 'For example, within 1 hour' },
    {
      key: 'alternativesTolerated',
      kind: 'text',
      label: 'Alternatives tolerated',
      hint: 'For example, cephalosporins'
    }
  ];

  const blank: AllergyItem = {
    allergen: '',
    reactionType: '',
    severity: '',
    timing: '',
    alternativesTolerated: ''
  };
</script>

<RecordList bind:records={allergies} {fields} {blank} noun="allergy" />
