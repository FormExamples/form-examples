<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.patient;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">
    Patient demographics and anthropometry (height and weight drive predicted values).
  </p>

  <Field label="Given name" inputId="givenName" required>
    <TextInput id="givenName" label="Given name" bind:value={d.givenName} required />
  </Field>

  <Field label="Family name" inputId="familyName" required>
    <TextInput id="familyName" label="Family name" bind:value={d.familyName} required />
  </Field>

  <Field label="Date of birth" inputId="dateOfBirth">
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.dateOfBirth} />
  </Field>

  <Field label="NHS number" inputId="nhsNumber">
    <TextInput
      id="nhsNumber"
      label="NHS number"
      placeholder="NNN NNN NNNN"
      bind:value={d.nhsNumber}
    />
  </Field>

  <Field label="Height (cm)" inputId="heightCm">
    <NumberInput
      id="heightCm"
      label="Height (cm)"
      min={50}
      max={250}
      step={0.1}
      bind:value={d.heightCm}
    />
  </Field>

  <Field label="Weight (kg)" inputId="weightKg">
    <NumberInput
      id="weightKg"
      label="Weight (kg)"
      min={2}
      max={350}
      step={0.1}
      bind:value={d.weightKg}
    />
  </Field>
</Fieldset>
