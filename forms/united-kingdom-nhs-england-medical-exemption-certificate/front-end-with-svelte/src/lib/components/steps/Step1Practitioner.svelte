<script lang="ts">
  import { application } from '#lib/stores/application.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import TextInput from '#lib/components/ui/TextInput.svelte';
  import Select from '#lib/components/ui/Select.svelte';
  import TextAreaInput from '#lib/components/ui/TextAreaInput.svelte';

  const data = application.data;

  const roleOptions = [
    { value: 'gp', label: 'General practitioner (GP)' },
    { value: 'hospital-doctor', label: 'Hospital doctor' },
    { value: 'nurse-practitioner', label: 'Nurse practitioner' },
    { value: 'pharmacist-prescriber', label: 'Pharmacist prescriber' },
    { value: 'other', label: 'Other' }
  ];

  const registrationBodyOptions = [
    { value: 'GMC', label: 'GMC (General Medical Council)' },
    { value: 'NMC', label: 'NMC (Nursing & Midwifery Council)' },
    { value: 'HCPC', label: 'HCPC (Health & Care Professions Council)' },
    { value: 'GPhC', label: 'GPhC (General Pharmaceutical Council)' },
    { value: 'other', label: 'Other' }
  ];
</script>

<Fieldset
  title="Practitioner identification"
  description="The FP92A must be completed by a registered medical practitioner or health professional with access to the patient's medical records."
>
  <TextInput
    label="Practitioner full name"
    name="practitionerName"
    bind:value={data.practitionerName}
    required
  />

  <Select
    label="Role"
    name="practitionerRole"
    options={roleOptions}
    bind:value={data.practitionerRole}
    required
  />

  <div class="grid grid-cols-1 gap-x-4 md:grid-cols-2">
    <Select
      label="Registration body"
      name="practitionerRegistrationBody"
      options={registrationBodyOptions}
      bind:value={data.registrationBody}
      required
    />
    <TextInput
      label="Registration number"
      name="practitionerRegistrationNumber"
      bind:value={data.registrationNumber}
      placeholder="e.g. 1234567"
      required
    />
  </div>

  <TextInput
    label="Practice / surgery name"
    name="practiceName"
    bind:value={data.practiceName}
    required
  />

  <TextInput
    label="Practice code"
    name="practiceCode"
    bind:value={data.practiceCode}
    placeholder="NHS practice code"
  />

  <TextAreaInput
    label="Practice postal address"
    name="practiceAddress"
    bind:value={data.practiceAddress}
    rows={3}
  />

  <div class="grid grid-cols-1 gap-x-4 md:grid-cols-2">
    <TextInput label="Postcode" name="practitionerPostcode" bind:value={data.practicePostcode} />
    <TextInput
      label="Telephone"
      name="practitionerPhone"
      type="tel"
      bind:value={data.practicePhone}
    />
  </div>

  <TextInput
    label="Date of completion"
    name="practitionerCompletionDate"
    type="date"
    bind:value={data.completedDate}
    required
  />
</Fieldset>
