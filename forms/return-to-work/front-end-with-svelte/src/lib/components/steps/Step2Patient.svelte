<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const p = assessment.data.patient;
</script>

<Fieldset legend="Patient identification">
  <p class="hint">The employee who has been examined.</p>

  <Field label="NHS number" inputId="nhsNumber">
    <TextInput
      id="nhsNumber"
      label="NHS number"
      placeholder="000 000 0000"
      bind:value={p.nhsNumber}
    />
  </Field>

  <Field label="Given name" inputId="givenName">
    <TextInput id="givenName" label="Given name" bind:value={p.givenName} />
  </Field>

  <Field label="Family name" inputId="familyName" required>
    <TextInput id="familyName" label="Family name" bind:value={p.familyName} required />
  </Field>

  <Field label="Date of birth" inputId="dob" required>
    <DateInput id="dob" label="Date of birth" bind:value={p.dateOfBirth} required />
  </Field>

  <Field label="Sex" inputId="sex">
    <Select id="sex" label="Sex" bind:value={p.sex}>
      <option value="">-- Select --</option>
      <option value="female">Female</option>
      <option value="male">Male</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Phone" inputId="phone">
    <TextInput id="phone" label="Phone" bind:value={p.phone} />
  </Field>

  <Field label="Email" inputId="email">
    <TextInput id="email" label="Email" bind:value={p.email} />
  </Field>

  <Field label="Employer name" inputId="employerName">
    <TextInput id="employerName" label="Employer name" bind:value={p.employerName} />
  </Field>

  <Field label="Employer occupational-health contact" inputId="employerOhContact">
    <TextInput
      id="employerOhContact"
      label="Employer occupational-health contact"
      bind:value={p.employerOhContact}
    />
  </Field>
</Fieldset>
