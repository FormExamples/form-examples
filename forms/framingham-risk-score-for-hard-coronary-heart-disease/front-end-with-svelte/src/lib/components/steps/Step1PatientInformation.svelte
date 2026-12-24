<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import {
    DateInput,
    EmailInput,
    TelInput,
    TextAreaInput,
    TextInput
  } from '@lilydesignsystem/svelte-headless';

  const p = assessment.data.patientInformation;
</script>

<Fieldset legend="Step 1 \u2014 Patient information">
  <p class="hint">Please provide patient identification details.</p>

  <div class="field-grid">
    <Field label="Full name" inputId="step-1-fullName">
      <TextInput id="step-1-fullName" label="Full name" bind:value={p.fullName} />
    </Field>
    <Field label="Date of birth" inputId="step-1-dateOfBirth">
      <DateInput id="step-1-dateOfBirth" label="Date of birth" bind:value={p.dateOfBirth} />
    </Field>
    <Field label="NHS number" inputId="step-1-nhsNumber">
      <TextInput id="step-1-nhsNumber" label="NHS number" bind:value={p.nhsNumber} />
    </Field>
    <Field label="Telephone" inputId="step-1-telephone">
      <TelInput id="step-1-telephone" label="Telephone" bind:value={p.telephone} />
    </Field>
    <Field label="Email" inputId="step-1-email">
      <EmailInput id="step-1-email" label="Email" bind:value={p.email} />
    </Field>
    <Field label="GP name" inputId="step-1-gpName">
      <TextInput id="step-1-gpName" label="GP name" bind:value={p.gpName} />
    </Field>
    <Field label="GP practice" inputId="step-1-gpPractice">
      <TextInput id="step-1-gpPractice" label="GP practice" bind:value={p.gpPractice} />
    </Field>
  </div>

  <Field label="Address" inputId="step-1-address">
    <TextAreaInput autoResize id="step-1-address" label="Address" rows={2} bind:value={p.address} />
  </Field>
</Fieldset>
