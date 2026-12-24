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
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.patient;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Patient demographics and identifiers.</p>

  <Field label="Given name" inputId="givenName" required>
    <TextInput id="givenName" label="Given name" bind:value={d.givenName} required />
  </Field>

  <Field label="Family name" inputId="patientFamilyName" required>
    <TextInput id="patientFamilyName" label="Family name" bind:value={d.familyName} required />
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

  <Field label="Date of birth" inputId="dateOfBirth">
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.dateOfBirth} />
  </Field>

  <Field label="Body mass index" inputId="bodyMassIndex" description="kg/m², if known.">
    <NumberInput
      id="bodyMassIndex"
      aria-describedby="bodyMassIndex-desc"
      label="Body mass index"
      min={10}
      max={80}
      step={0.1}
      bind:value={d.bodyMassIndex}
    />
  </Field>

  <Field label="Interpreter">
    <CheckboxGroup label="Interpreter">
      <label>
        <CheckboxInput label="Interpreter required" bind:checked={d.interpreterRequired} />
        Interpreter required
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
