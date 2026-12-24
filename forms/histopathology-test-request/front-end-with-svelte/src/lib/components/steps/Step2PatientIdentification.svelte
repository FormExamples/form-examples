<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxInput, DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/result.svelte.js';

  const d = request.data.patient;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">The patient the tissue specimen was taken from.</p>

  <Field label="Given name" inputId="givenName">
    <TextInput id="givenName" label="Given name" bind:value={d.givenName} />
  </Field>

  <Field label="Family name" inputId="familyName">
    <TextInput id="familyName" label="Family name" bind:value={d.familyName} />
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

  <Field label="Interpreter required" inputId="interpreterRequired">
    <CheckboxInput
      id="interpreterRequired"
      label="Interpreter required"
      bind:checked={d.interpreterRequired}
    />
  </Field>
</Fieldset>
