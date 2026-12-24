<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';

  const p = assessment.data.patientIdentification;
</script>

<Fieldset legend="Patient Identification">
  <p class="hint">Patient details to appear on the front page of the MAT B1 certificate.</p>

  <Field label="Patient's full name" required inputId="patientName">
    <TextInput
      id="patientName"
      label="Patient's full name"
      required
      placeholder="As it should appear above Part A"
      bind:value={p.patientName}
    />
  </Field>

  <Field label="Date of birth" inputId="patientDateOfBirth">
    <DateInput id="patientDateOfBirth" label="Date of birth" bind:value={p.dateOfBirth} />
  </Field>

  <Field label="NHS number" inputId="nhsNumber" description="Optional, for record-keeping">
    <TextInput
      id="nhsNumber"
      aria-describedby="nhsNumber-desc"
      label="NHS number"
      bind:value={p.nhsNumber}
    />
  </Field>
</Fieldset>
