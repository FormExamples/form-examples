<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data;
</script>

<Fieldset legend="2. Patient Identification">
  <p class="hint">Who the test is for. The proband or at-risk relative.</p>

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
    <TextInput
      id="givenName"
      label="Given name"
      placeholder="Given name"
      bind:value={d.patient.givenName}
    />
  </Field>

  <Field label="Family name" inputId="familyName">
    <TextInput
      id="familyName"
      label="Family name"
      placeholder="Family name"
      bind:value={d.patient.familyName}
    />
  </Field>

  <Field label="Date of birth" inputId="dateOfBirth">
    <DateInput id="dateOfBirth" label="Date of birth" bind:value={d.patient.dateOfBirth} />
  </Field>

  <Field label="Address" inputId="addressLine">
    <TextInput
      id="addressLine"
      label="Address"
      placeholder="Address line"
      bind:value={d.patient.addressLine}
    />
  </Field>
</Fieldset>
