<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import AllergyEntry from '#lib/components/ui/AllergyEntry.svelte';

  const d = $state(assessment.data.drugAllergies);
  const yesNo = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' }
  ];
</script>

<Fieldset legend="Drug Allergies">
  <p class="hint">Specific drug allergies, reaction types, severity, and cross-reactivity.</p>

  <Field label="Do you have any drug allergies?">
    <RadioGroup label="Do you have any drug allergies?">
      {#each yesNo as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="hasDrugAllergies"
            value={opt.value}
            bind:group={d.hasDrugAllergies}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  {#if d.hasDrugAllergies === 'yes'}
    <Field label="Drug allergy details">
      <AllergyEntry bind:allergies={d.drugAllergies} />
    </Field>

    <Field label="Cross-reactivity concerns" inputId="crossReactivity">
      <TextAreaInput
        autoResize
        id="crossReactivity"
        label="Cross-reactivity concerns"
        rows={3}
        bind:value={d.crossReactivityConcerns}
      />
    </Field>
  {/if}
</Fieldset>
