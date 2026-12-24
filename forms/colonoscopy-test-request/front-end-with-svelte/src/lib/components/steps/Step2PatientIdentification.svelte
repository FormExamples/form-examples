<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Patient demographics, body mass index, and the care setting.</p>

  <Field label="Given name" inputId="givenName" required>
    <TextInput id="givenName" label="Given name" bind:value={d.patient.givenName} required />
  </Field>

  <Field label="Family name" inputId="familyName" required>
    <TextInput id="familyName" label="Family name" bind:value={d.patient.familyName} required />
  </Field>

  <Field label="Date of birth" inputId="dateOfBirth">
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.patient.dateOfBirth} />
  </Field>

  <Field label="NHS number" inputId="nhsNumber">
    <TextInput
      id="nhsNumber"
      label="NHS number"
      placeholder="NNN NNN NNNN"
      bind:value={d.patient.nhsNumber}
    />
  </Field>

  <Field label="Body mass index" inputId="bodyMassIndex" description="kg/m²">
    <NumberInput
      id="bodyMassIndex"
      aria-describedby="bodyMassIndex-desc"
      label="Body mass index"
      min={10}
      max={80}
      step={0.1}
      bind:value={d.patient.bodyMassIndex}
    />
  </Field>

  <Field label="Care setting" inputId="setting">
    <Select id="setting" label="Care setting" bind:value={d.patient.setting}>
      <option value="">Select…</option>
      <option value="outpatient">Outpatient</option>
      <option value="inpatient">Inpatient</option>
      <option value="community">Community</option>
      <option value="emergency">Emergency</option>
    </Select>
  </Field>
</Fieldset>
