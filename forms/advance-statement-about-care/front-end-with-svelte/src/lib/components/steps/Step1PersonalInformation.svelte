<script lang="ts">
  import { DateInput, EmailInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';

  import { assessment } from '#lib/stores/assessment.svelte.js';

  const p = $state(assessment.data.personalInformation);
</script>

<Fieldset legend="Personal Information">
  <p class="hint">Your basic details for identification and contact purposes</p>
  <div class="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
    <Field label="Given Name" required inputId="givenName">
      <TextInput id="givenName" label="Given Name" required bind:value={p.givenName} />
    </Field>
    <Field label="Family Name" required inputId="familyName">
      <TextInput id="familyName" label="Family Name" required bind:value={p.familyName} />
    </Field>
  </div>

  <Field label="Date of Birth" required inputId="dob">
    <DateInput id="dob" label="Date of Birth" required bind:value={p.dateOfBirth} />
  </Field>
  <Field label="NHS Number" inputId="nhsNumber">
    <TextInput
      id="nhsNumber"
      label="NHS Number"
      placeholder="e.g. 943 476 5919"
      bind:value={p.nhsNumber}
    />
  </Field>
  <Field label="Address" required inputId="address">
    <TextInput id="address" label="Address" required bind:value={p.address} />
  </Field>
  <Field label="Postcode" inputId="postcode">
    <TextInput id="postcode" label="Postcode" bind:value={p.postcode} />
  </Field>
  <Field label="Telephone" inputId="telephone">
    <TextInput id="telephone" label="Telephone" bind:value={p.telephone} />
  </Field>
  <Field label="Email" inputId="email">
    <EmailInput id="email" label="Email" bind:value={p.email} />
  </Field>

  <div class="mt-4 border-t border-base-300 pt-4">
    <h3 class="mb-3 text-sm font-semibold text-base-content/70">GP Details</h3>
    <Field label="GP Name" inputId="gpName">
      <TextInput id="gpName" label="GP Name" bind:value={p.gpName} />
    </Field>
    <Field label="GP Practice" inputId="gpPractice">
      <TextInput id="gpPractice" label="GP Practice" bind:value={p.gpPractice} />
    </Field>
    <Field label="GP Telephone" inputId="gpTelephone">
      <TextInput id="gpTelephone" label="GP Telephone" bind:value={p.gpTelephone} />
    </Field>
  </div>
</Fieldset>
