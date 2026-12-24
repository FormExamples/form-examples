<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { CheckboxInput, DateInput, TextInput } from '@lilydesignsystem/svelte-headless';

  const d = assessment.data.patient;
</script>

<Fieldset legend="Step 2 of 7 · Patient identification">
  <p class="hint">Patient demographics and positive patient identification.</p>

  <div class="field-grid">
    <Field label="Given name" required inputId="patient-givenName">
      <TextInput id="patient-givenName" label="Given name" required bind:value={d.givenName} />
    </Field>
    <Field label="Family name" required inputId="patient-familyName">
      <TextInput id="patient-familyName" label="Family name" required bind:value={d.familyName} />
    </Field>
  </div>

  <div class="field-grid">
    <Field label="Date of birth" inputId="patient-dateOfBirth">
      <DateInput id="patient-dateOfBirth" label="Date of birth" bind:value={d.dateOfBirth} />
    </Field>
    <Field label="NHS number" inputId="patient-nhsNumber">
      <TextInput
        id="patient-nhsNumber"
        label="NHS number"
        placeholder="NNN NNN NNNN"
        bind:value={d.nhsNumber}
      />
    </Field>
  </div>

  <h3 class="subhead">Identity safety</h3>
  <label class="bool-field">
    <CheckboxInput
      id="patient-positivePatientIdConfirmed"
      label="Positive patient identification confirmed at the bedside"
      bind:checked={d.positivePatientIdConfirmed}
    />
    <span>Positive patient identification confirmed at the bedside</span>
  </label>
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
  .subhead {
    margin: 1rem 0 0.25rem;
    font-weight: 600;
  }
  .bool-field {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
</style>
