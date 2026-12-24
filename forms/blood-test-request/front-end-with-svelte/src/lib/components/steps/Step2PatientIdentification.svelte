<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { requestStore } from '#lib/stores/request.svelte.js';

  const d = requestStore.data.patient;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Identify the patient the blood sample will be taken from.</p>

  <Field label="Given name" inputId="givenName" required>
    <TextInput id="givenName" label="Given name" bind:value={d.givenName} required />
  </Field>

  <Field label="Family name" inputId="familyName" required>
    <TextInput id="familyName" label="Family name" bind:value={d.familyName} required />
  </Field>

  <Field label="Date of birth" inputId="dateOfBirth" required>
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.dateOfBirth} required />
  </Field>

  <Field label="NHS number" inputId="nhsNumber" required description="Formatted NNN NNN NNNN.">
    <TextInput
      id="nhsNumber"
      aria-describedby="nhsNumber-desc"
      label="NHS number"
      placeholder="e.g. 401 234 5678"
      bind:value={d.nhsNumber}
      required
    />
  </Field>
</Fieldset>
