<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const c = assessment.data.context;
</script>

<Fieldset legend="Step 1 of 6 — Assessment context">
  <p class="hint">
    Who is interpreting the result, when, where, and the laboratory sample reference.
  </p>

  <Field label="Assessing clinician name" required inputId="context-clinicianName">
    <TextInput
      id="context-clinicianName"
      label="Assessing clinician name"
      placeholder="e.g. Dr G. Osei"
      required
      bind:value={c.clinicianName}
    />
  </Field>

  <Field label="Clinician role" required inputId="context-clinicianRole">
    <Select id="context-clinicianRole" label="Clinician role" required bind:value={c.clinicianRole}>
      <option value="">— Select —</option>
      <option value="doctor">Doctor</option>
      <option value="nurse">Nurse</option>
      <option value="pharmacist">Pharmacist</option>
      <option value="laboratory-staff">Laboratory staff</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Date and time of assessment" inputId="context-assessedAt">
    <TextInput
      id="context-assessedAt"
      label="Date and time of assessment"
      type="datetime-local"
      class="date-input"
      bind:value={c.assessedAt}
    />
  </Field>

  <Field label="Care setting" required inputId="context-careSetting">
    <Select id="context-careSetting" label="Care setting" required bind:value={c.careSetting}>
      <option value="">— Select —</option>
      <option value="general-practice">General practice</option>
      <option value="ward">Ward</option>
      <option value="emergency-department">Emergency department</option>
      <option value="outpatient">Outpatient</option>
      <option value="laboratory">Laboratory</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Laboratory sample reference" inputId="context-sampleReference">
    <TextInput
      id="context-sampleReference"
      label="Laboratory sample reference"
      placeholder="e.g. LAB-100482-S1"
      bind:value={c.sampleReference}
    />
  </Field>
</Fieldset>
