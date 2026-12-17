<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { requestStore } from '#lib/stores/request.svelte.js';

  const d = requestStore.data.patient;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Identify the patient the blood sample will be taken from.</p>

  <Field label="First name" inputId="firstName" required>
    <TextInput id="firstName" label="First name" bind:value={d.firstName} required />
  </Field>

  <Field label="Last name" inputId="lastName" required>
    <TextInput id="lastName" label="Last name" bind:value={d.lastName} required />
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
