<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { requestStore } from '#lib/stores/request.svelte.js';

  const d = requestStore.data.clinician;
</script>

<Fieldset legend="1. Requesting Clinician">
  <p class="hint">
    Identify the clinician making this referral, their registration, and contact details.
  </p>

  <Field label="Clinician name" inputId="clinicianName" required>
    <TextInput
      id="clinicianName"
      label="Clinician name"
      placeholder="e.g. Dr Sarah Owen"
      bind:value={d.clinicianName}
      required
    />
  </Field>

  <Field label="Clinician role" inputId="clinicianRole">
    <Select id="clinicianRole" label="Clinician role" bind:value={d.clinicianRole}>
      <option value="">Select…</option>
      <option value="radiologist">Radiologist</option>
      <option value="gp">GP</option>
      <option value="breast-surgeon">Breast surgeon</option>
      <option value="oncologist">Oncologist</option>
      <option value="hospital-doctor">Hospital doctor</option>
      <option value="radiographer">Radiographer</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Registration body" inputId="registrationBody">
    <Select id="registrationBody" label="Registration body" bind:value={d.registrationBody}>
      <option value="">Select…</option>
      <option value="GMC">GMC</option>
      <option value="NMC">NMC</option>
      <option value="HCPC">HCPC</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Registration number" inputId="registrationNumber">
    <TextInput
      id="registrationNumber"
      label="Registration number"
      placeholder="e.g. 7012345"
      bind:value={d.registrationNumber}
    />
  </Field>

  <Field
    label="Requester contact"
    inputId="requesterContact"
    description="Bleep or phone, for any vetting queries."
  >
    <TextInput
      id="requesterContact"
      aria-describedby="requesterContact-desc"
      label="Requester contact"
      bind:value={d.requesterContact}
    />
  </Field>

  <Field
    label="Supervising consultant"
    inputId="supervisingConsultant"
    description="If the referrer is in training."
  >
    <TextInput
      id="supervisingConsultant"
      aria-describedby="supervisingConsultant-desc"
      label="Supervising consultant"
      bind:value={d.supervisingConsultant}
    />
  </Field>

  <Field label="Site / clinic name" inputId="clinicianSiteName">
    <TextInput id="clinicianSiteName" label="Site / clinic name" bind:value={d.siteName} />
  </Field>

  <Field label="Referral date" inputId="referralDate">
    <DateInput id="referralDate" label="Referral date" bind:value={d.referralDate} />
  </Field>
</Fieldset>
