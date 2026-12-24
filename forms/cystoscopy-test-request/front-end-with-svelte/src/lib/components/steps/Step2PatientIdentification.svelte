<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { requestStore } from '#lib/stores/result.svelte.js';

  const p = requestStore.data.patient;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Who the request is for. Age drives the NICE NG12 two-week-wait thresholds.</p>

  <Field label="NHS number" inputId="nhsNumber" required>
    <TextInput
      id="nhsNumber"
      label="NHS number"
      placeholder="e.g. 485 777 3456"
      bind:value={p.nhsNumber}
      required
    />
  </Field>

  <Field label="Given name" inputId="givenName">
    <TextInput
      id="givenName"
      label="Given name"
      placeholder="Given name"
      bind:value={p.givenName}
    />
  </Field>

  <Field label="Family name" inputId="familyName">
    <TextInput
      id="familyName"
      label="Family name"
      placeholder="Family name"
      bind:value={p.familyName}
    />
  </Field>

  <Field label="Date of birth" inputId="dateOfBirth">
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={p.dateOfBirth} />
  </Field>

  <Field
    label="Age (years)"
    inputId="age"
    description="Used for NICE NG12 two-week-wait age thresholds."
  >
    <NumberInput
      id="age"
      aria-describedby="age-desc"
      label="Age (years)"
      min={0}
      max={120}
      bind:value={p.age}
    />
  </Field>
</Fieldset>
