<script lang="ts">
  import { application } from '#lib/stores/application.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import RadioGroup from '#lib/components/ui/RadioGroup.svelte';
  import TextInput from '#lib/components/ui/TextInput.svelte';

  const data = application.data;

  const applicationKindOptions = [
    { value: 'new', label: 'New application' },
    { value: 'renewal', label: 'Renewal' },
    { value: 'replacement', label: 'Replacement (lost / damaged)' }
  ];
</script>

<Fieldset
  title="Existing exemption check"
  description="Is the patient renewing or replacing a certificate? Renewals should be timed within the NHSBSA renewal window."
>
  <RadioGroup
    label="Application kind"
    name="applicationKind"
    options={applicationKindOptions}
    bind:value={data.applicationKind}
    required
  />

  <TextInput
    label="Previous certificate number (if any)"
    name="previousCertificateNumber"
    bind:value={data.previousCertificateNumber}
    placeholder="As printed on the existing certificate"
  />

  <TextInput
    label="Previous certificate expiry date (if any)"
    name="previousCertificateExpiry"
    type="date"
    bind:value={data.previousCertificateExpiry}
  />
</Fieldset>
