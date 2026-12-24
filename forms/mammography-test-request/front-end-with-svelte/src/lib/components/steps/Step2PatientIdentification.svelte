<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { requestStore } from '#lib/stores/request.svelte.js';

  const d = requestStore.data.patient;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Patient demographics — date of birth drives the age-based NICE NG12 triggers.</p>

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

  <Field label="Body mass index" inputId="bodyMassIndex" description="kg/m²">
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
</Fieldset>
