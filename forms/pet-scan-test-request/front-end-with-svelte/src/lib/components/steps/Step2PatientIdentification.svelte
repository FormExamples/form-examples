<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import {
    CheckboxGroup,
    CheckboxInput,
    DateInput,
    TextInput
  } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.patient;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Patient demographics, weight, and care setting.</p>

  <Field label="Given name" inputId="givenName">
    <TextInput
      id="givenName"
      label="Given name"
      placeholder="Given name"
      bind:value={d.givenName}
    />
  </Field>

  <Field label="Family name" inputId="familyName">
    <TextInput
      id="familyName"
      label="Family name"
      placeholder="Family name"
      bind:value={d.familyName}
    />
  </Field>

  <Field label="Date of birth" inputId="dateOfBirth">
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.dateOfBirth} />
  </Field>

  <Field label="NHS number" inputId="nhsNumber" required>
    <TextInput
      id="nhsNumber"
      label="NHS number"
      placeholder="e.g. 485 777 3456"
      bind:value={d.nhsNumber}
      required
    />
  </Field>

  <Field label="Weight (kg)" inputId="weightKg">
    <NumberInput
      id="weightKg"
      label="Weight (kg)"
      min={0}
      max={500}
      step={0.1}
      bind:value={d.weightKg}
    />
  </Field>

  <Field label="Care setting" inputId="setting">
    <Select id="setting" label="Care setting" bind:value={d.setting}>
      <option value="">Select…</option>
      <option value="outpatient">Outpatient</option>
      <option value="inpatient">Inpatient</option>
      <option value="community">Community</option>
      <option value="emergency">Emergency</option>
    </Select>
  </Field>

  <Field label="Interpreter">
    <CheckboxGroup label="Interpreter">
      <label>
        <CheckboxInput label="Interpreter required" bind:checked={d.interpreterRequired} /> Interpreter
        required
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
