<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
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

  <Field label="Given name" inputId="givenName">
    <TextInput id="givenName" label="Given name" bind:value={d.patient.givenName} />
  </Field>

  <Field label="Family name" inputId="familyName">
    <TextInput id="familyName" label="Family name" bind:value={d.patient.familyName} />
  </Field>

  <Field label="Date of birth" inputId="dateOfBirth">
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.patient.dateOfBirth} />
  </Field>
</Fieldset>
