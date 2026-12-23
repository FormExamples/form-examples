<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { requestStore } from '#lib/stores/result.svelte.js';

  let d = $derived(requestStore.data);
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Who the referral is for.</p>

  <Field label="NHS number" inputId="nhsNumber" required>
    <TextInput
      id="nhsNumber"
      label="NHS number"
      placeholder="e.g. 485 777 3456"
      bind:value={d.patient.nhsNumber}
      required
    />
  </Field>

  <Field label="First name" inputId="firstName">
    <TextInput id="firstName" label="First name" bind:value={d.patient.firstName} />
  </Field>

  <Field label="Last name" inputId="lastName">
    <TextInput id="lastName" label="Last name" bind:value={d.patient.lastName} />
  </Field>

  <Field label="Date of birth" inputId="dateOfBirth">
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.patient.dateOfBirth} />
  </Field>
</Fieldset>
