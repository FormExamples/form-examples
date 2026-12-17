<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import {
    CheckboxGroup,
    CheckboxInput,
    DateInput,
    TextInput
  } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { requestStore } from '#lib/stores/result.svelte.js';

  const d = requestStore.data.patient;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Who the request is for.</p>

  <Field label="NHS number" inputId="nhsNumber" required>
    <TextInput
      id="nhsNumber"
      label="NHS number"
      placeholder="e.g. 485 777 3456"
      bind:value={d.nhsNumber}
      required
    />
  </Field>

  <Field label="First name" inputId="firstName">
    <TextInput
      id="firstName"
      label="First name"
      placeholder="First name"
      bind:value={d.firstName}
    />
  </Field>

  <Field label="Last name" inputId="lastName">
    <TextInput id="lastName" label="Last name" placeholder="Last name" bind:value={d.lastName} />
  </Field>

  <Field label="Date of birth" inputId="dateOfBirth">
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.dateOfBirth} />
  </Field>

  <Field label="Body mass index" inputId="bodyMassIndex" description="kg/m². Optional.">
    <NumberInput
      id="bodyMassIndex"
      aria-describedby="bodyMassIndex-desc"
      label="Body mass index"
      min={10}
      max={80}
      step="0.1"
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
