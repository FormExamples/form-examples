<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Identify the patient this response relates to.</p>

  <Field label="Given name" inputId="patientGivenName">
    <TextInput
      id="patientGivenName"
      label="Given name"
      placeholder="e.g. Jane"
      bind:value={d.patientGivenName}
    />
  </Field>

  <Field label="Family name" inputId="patientFamilyName" required>
    <TextInput
      id="patientFamilyName"
      label="Family name"
      placeholder="e.g. Smith"
      bind:value={d.patientFamilyName}
      required
    />
  </Field>

  <Field
    label="NHS number"
    inputId="patientNhsNumber"
    description="The patient's 10-digit NHS number."
  >
    <TextInput
      id="patientNhsNumber"
      aria-describedby="patientNhsNumber-desc"
      label="NHS number"
      placeholder="e.g. 943 476 5919"
      bind:value={d.patientNhsNumber}
    />
  </Field>

  <Field label="Date of birth" inputId="patientBirthDate">
    <DateInput id="patientBirthDate" label="Date of birth" bind:value={d.patientBirthDate} />
  </Field>
</Fieldset>
