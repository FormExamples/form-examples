<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data;
</script>

<Fieldset legend="1. Requesting Clinician">
  <p class="hint">Identify the clinician making this cytology request and how to reach them.</p>

  <Field label="Clinician name" inputId="clinicianName" required>
    <TextInput
      id="clinicianName"
      label="Clinician name"
      placeholder="e.g. Dr Sarah Owen"
      bind:value={d.clinician.clinicianName}
      required
    />
  </Field>

  <Field label="Clinician role" inputId="clinicianRole">
    <Select id="clinicianRole" label="Clinician role" bind:value={d.clinician.clinicianRole}>
      <option value="">Select…</option>
      <option value="pathologist">Pathologist</option>
      <option value="gp">GP</option>
      <option value="gynaecologist">Gynaecologist</option>
      <option value="respiratory-physician">Respiratory physician</option>
      <option value="urologist">Urologist</option>
      <option value="nurse">Nurse</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Registration body" inputId="registrationBody">
    <Select
      id="registrationBody"
      label="Registration body"
      bind:value={d.clinician.registrationBody}
    >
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
      bind:value={d.clinician.registrationNumber}
    />
  </Field>

  <Field
    label="Requester contact (bleep / phone)"
    inputId="requesterContact"
    description="For any vetting queries."
  >
    <TextInput
      id="requesterContact"
      aria-describedby="requesterContact-desc"
      label="Requester contact"
      placeholder="e.g. email or bleep"
      bind:value={d.clinician.requesterContact}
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
      bind:value={d.clinician.supervisingConsultant}
    />
  </Field>

  <Field label="Site / clinic name" inputId="siteName">
    <TextInput id="siteName" label="Site / clinic name" bind:value={d.clinician.siteName} />
  </Field>

  <Field label="Referral date" inputId="referralDate">
    <DateInput id="referralDate" label="Referral date" bind:value={d.clinician.referralDate} />
  </Field>
</Fieldset>
