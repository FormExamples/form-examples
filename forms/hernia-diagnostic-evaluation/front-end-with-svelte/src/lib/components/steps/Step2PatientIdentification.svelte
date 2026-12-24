<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { OPTIONS } from '#lib/config/options.js';
  import { evaluationStore } from '#lib/stores/assessment.svelte.js';

  const d = evaluationStore.data;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Who is being examined.</p>

  <Field label="Given name" inputId="patient-givenName" required>
    <TextInput
      id="patient-givenName"
      label="Given name"
      bind:value={d.patient.givenName}
      required
    />
  </Field>
  <Field label="Family name" inputId="patient-familyName">
    <TextInput id="patient-familyName" label="Family name" bind:value={d.patient.familyName} />
  </Field>
  <Field
    label="Date of birth"
    inputId="patient-birthDate"
    description="Patients under 16 raise a paediatric safety flag."
  >
    <DateInput
      id="patient-birthDate"
      aria-describedby="patient-birthDate-desc"
      label="Date of birth"
      bind:value={d.patient.birthDate}
    />
  </Field>
  <Field label="Sex" inputId="patient-sex">
    <Select id="patient-sex" label="Sex" bind:value={d.patient.sex}>
      <option value="">— Select —</option>
      {#each OPTIONS.sex as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="NHS number" inputId="patient-nhsNumber">
    <TextInput id="patient-nhsNumber" label="NHS number" bind:value={d.patient.nhsNumber} />
  </Field>
  <Field label="Email" inputId="patient-email">
    <TextInput id="patient-email" type="email" label="Email" bind:value={d.patient.email} />
  </Field>
  <Field label="Phone" inputId="patient-phone">
    <TextInput id="patient-phone" type="tel" label="Phone" bind:value={d.patient.phone} />
  </Field>
</Fieldset>
