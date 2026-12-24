<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const c = request.data.clinician;
</script>

<Fieldset legend="1. Requesting Clinician">
  <p class="hint">
    Who is requesting the lumbar puncture, their registration, and contact details.
  </p>

  <Field label="Requesting clinician" inputId="clinicianName" required>
    <TextInput
      id="clinicianName"
      label="Requesting clinician"
      placeholder="e.g. Dr Sarah Owen"
      bind:value={c.clinicianName}
      required
    />
  </Field>

  <Field label="Role" inputId="clinicianRole">
    <TextInput
      id="clinicianRole"
      label="Role"
      placeholder="e.g. neurology registrar, GP, anaesthetist"
      bind:value={c.clinicianRole}
    />
  </Field>

  <Field label="Registration body" inputId="registrationBody">
    <TextInput
      id="registrationBody"
      label="Registration body"
      placeholder="e.g. GMC, NMC"
      bind:value={c.registrationBody}
    />
  </Field>

  <Field label="Registration number" inputId="registrationNumber">
    <TextInput
      id="registrationNumber"
      label="Registration number"
      placeholder="e.g. 7012345"
      bind:value={c.registrationNumber}
    />
  </Field>

  <Field
    label="Supervising consultant"
    inputId="supervisingConsultant"
    description="If the requester is in training."
  >
    <TextInput
      id="supervisingConsultant"
      aria-describedby="supervisingConsultant-desc"
      label="Supervising consultant"
      bind:value={c.supervisingConsultant}
    />
  </Field>

  <Field
    label="Requester contact"
    inputId="requesterContact"
    description="For any vetting queries."
  >
    <TextInput
      id="requesterContact"
      aria-describedby="requesterContact-desc"
      label="Requester contact"
      placeholder="e.g. email or bleep"
      bind:value={c.requesterContact}
    />
  </Field>

  <Field label="Site / hospital" inputId="siteName">
    <TextInput
      id="siteName"
      label="Site / hospital"
      placeholder="e.g. John Radcliffe Hospital"
      bind:value={c.siteName}
    />
  </Field>

  <Field label="Referral date" inputId="referralDate">
    <DateInput id="referralDate" label="Referral date" bind:value={c.referralDate} />
  </Field>
</Fieldset>
