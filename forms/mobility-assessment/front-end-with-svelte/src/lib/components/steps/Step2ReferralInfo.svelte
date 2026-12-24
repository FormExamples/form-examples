<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';

  const r = assessment.data.referralInfo;
</script>

<Fieldset legend="Referral Information">
  <p class="hint">Details about the referral for mobility assessment.</p>

  <Field label="Referring Provider" required inputId="referringProvider">
    <TextInput
      id="referringProvider"
      label="Referring Provider"
      required
      bind:value={r.referringProvider}
    />
  </Field>
  <Field label="Referral Date" inputId="referralDate">
    <DateInput id="referralDate" label="Referral Date" bind:value={r.referralDate} />
  </Field>
  <Field label="Reason for Referral" inputId="referralReason">
    <TextAreaInput
      autoResize
      id="referralReason"
      label="Reason for Referral"
      rows={3}
      placeholder="Describe the reason for the mobility assessment referral..."
      bind:value={r.referralReason}
    />
  </Field>
  <Field label="Primary Diagnosis" inputId="primaryDiagnosis">
    <TextInput id="primaryDiagnosis" label="Primary Diagnosis" bind:value={r.primaryDiagnosis} />
  </Field>
  <Field label="Secondary Diagnoses" inputId="secondaryDiagnoses">
    <TextAreaInput
      autoResize
      id="secondaryDiagnoses"
      label="Secondary Diagnoses"
      rows={3}
      placeholder="List any secondary diagnoses..."
      bind:value={r.secondaryDiagnoses}
    />
  </Field>
</Fieldset>
