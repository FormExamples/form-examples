<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import AllergyEntry from '#lib/components/ui/AllergyEntry.svelte';
  import TextAreaInput from '#lib/components/ui/TextAreaInput.svelte';

  const a = assessment.data.allergies;

  const listOf = (text: string) =>
    text
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

  // What was typed, commas and spaces included, for as long as it still says what
  // the store holds; otherwise (a restored draft, "Start over") the store's list.
  let typed = $state('');
  const environmental = {
    get text() {
      const stored = a.environmentalAllergens.join(', ');
      return listOf(typed).join(', ') === stored ? typed : stored;
    },
    set text(value) {
      typed = value;
      a.environmentalAllergens = listOf(value);
    }
  };
</script>

<Fieldset legend="Allergies">
  <p class="hint">Drug allergies and environmental allergens.</p>

  <Field label="Drug Allergies">
    <AllergyEntry bind:allergies={a.drugAllergies} />
  </Field>

  <Field
    label="Environmental Allergens"
    inputId="envAllergens"
    description="comma-separated, e.g. dust mites, pollen, mould, animal dander"
  >
    <TextAreaInput
      id="envAllergens"
      aria-describedby="envAllergens-desc"
      label="Environmental allergens"
      rows={3}
      bind:value={environmental.text}
    />
  </Field>
</Fieldset>
