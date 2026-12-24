<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import AllergyEntry from '#lib/components/ui/AllergyEntry.svelte';
  import YesNoField from '#lib/components/ui/YesNoField.svelte';

  const a = $state(assessment.data.allergies);
</script>

<Fieldset legend="Allergies & Adverse Reactions">
  <p class="hint">
    Document all allergies. Anaphylaxis history and latex allergy raise safety-critical flags.
  </p>

  <Field label="Allergies">
    <AllergyEntry bind:allergies={a.list} />
  </Field>

  <YesNoField label="Known latex allergy?" name="latexAllergy" bind:value={a.latexAllergy} />
</Fieldset>
