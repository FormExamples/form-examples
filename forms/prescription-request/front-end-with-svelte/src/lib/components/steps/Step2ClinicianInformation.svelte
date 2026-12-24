<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const c = assessment.data.clinicianInformation;
</script>

<Fieldset legend="Clinician Information">
  <p class="hint">Details of the prescribing clinician.</p>

  <div class="field-grid">
    <Field label="Given Name" required inputId="clinicianGivenName">
      <TextInput id="clinicianGivenName" label="Given Name" required bind:value={c.givenName} />
    </Field>
    <Field label="Family Name" required inputId="clinicianFamilyName">
      <TextInput id="clinicianFamilyName" label="Family Name" required bind:value={c.familyName} />
    </Field>
  </div>

  <Field label="NHS Employee Number" inputId="nhsEmployeeNumber">
    <TextInput
      id="nhsEmployeeNumber"
      label="NHS Employee Number"
      placeholder="e.g. C1234567"
      bind:value={c.nhsEmployeeNumber}
    />
  </Field>

  <div class="field-grid">
    <Field label="Phone" required inputId="clinicianPhone">
      <TextInput id="clinicianPhone" label="Phone" bind:value={c.phone} required />
    </Field>
    <Field label="Email" inputId="clinicianEmail">
      <TextInput id="clinicianEmail" label="Email" type="email" bind:value={c.email} />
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
