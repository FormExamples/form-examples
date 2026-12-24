<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const p = assessment.data.patientInformation;
</script>

<Fieldset legend="Patient Information">
  <p class="hint">Details of the patient requesting the prescription.</p>

  <div class="field-grid">
    <Field label="Given Name" required inputId="patientGivenName">
      <TextInput id="patientGivenName" label="Given Name" required bind:value={p.givenName} />
    </Field>
    <Field label="Family Name" required inputId="patientFamilyName">
      <TextInput id="patientFamilyName" label="Family Name" required bind:value={p.familyName} />
    </Field>
  </div>

  <Field label="NHS Patient Number" inputId="nhsNumber">
    <TextInput
      id="nhsNumber"
      label="NHS Patient Number"
      placeholder="e.g. 943 476 5919"
      bind:value={p.nhsNumber}
    />
  </Field>

  <div class="field-grid">
    <Field label="Phone" required inputId="patientPhone">
      <TextInput id="patientPhone" label="Phone" bind:value={p.phone} required />
    </Field>
    <Field label="Email" inputId="patientEmail">
      <TextInput id="patientEmail" label="Email" type="email" bind:value={p.email} />
    </Field>
  </div>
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
