<script lang="ts">
  import { request } from '#lib/stores/request.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const d = $state(request.data.patient);
</script>

<Fieldset legend="Patient identification">
  <p class="hint">Patient demographics. BMI informs cuff-sizing suitability.</p>

  <div class="field-grid">
    <Field label="First name" required inputId="firstName">
      <TextInput id="firstName" label="First name" required bind:value={d.firstName} />
    </Field>
    <Field label="Last name" required inputId="lastName">
      <TextInput id="lastName" label="Last name" required bind:value={d.lastName} />
    </Field>
  </div>

  <div class="field-grid">
    <Field label="Date of birth" inputId="dateOfBirth">
      <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.dateOfBirth} />
    </Field>
    <Field label="NHS number" inputId="nhsNumber">
      <TextInput
        id="nhsNumber"
        label="NHS number"
        placeholder="NNN NNN NNNN"
        bind:value={d.nhsNumber}
      />
    </Field>
  </div>

  <Field label="Body mass index (kg/m²)" inputId="bodyMassIndex">
    <NumberInput
      id="bodyMassIndex"
      label="Body mass index"
      min={10}
      max={80}
      step={0.1}
      bind:value={d.bodyMassIndex}
    />
  </Field>
</Fieldset>

<style>
  .field-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  @media (max-width: 640px) {
    .field-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
