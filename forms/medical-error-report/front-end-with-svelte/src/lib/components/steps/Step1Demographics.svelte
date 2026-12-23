<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import TextInput from '#lib/components/ui/TextInput.svelte';
  import Select from '#lib/components/ui/Select.svelte';
  import RadioGroup from '#lib/components/ui/RadioGroup.svelte';

  const d = assessment.data.demographics;
  const yesNo = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' }
  ];
</script>

<Fieldset title="Demographics" description="Reporter information and facility details">
  <RadioGroup
    label="Submit this report anonymously?"
    name="anonymousReport"
    options={yesNo}
    bind:value={d.anonymousReport}
  />

  {#if d.anonymousReport !== 'yes'}
    <div class="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
      <TextInput
        label="Reporter Given Name"
        name="reporterGivenName"
        bind:value={d.reporterGivenName}
        required
      />
      <TextInput
        label="Reporter Family Name"
        name="reporterFamilyName"
        bind:value={d.reporterFamilyName}
        required
      />
    </div>

    <Select
      label="Reporter Role"
      name="reporterRole"
      options={[
        { value: 'doctor', label: 'Doctor' },
        { value: 'nurse', label: 'Nurse' },
        { value: 'pharmacist', label: 'Pharmacist' },
        { value: 'allied-health', label: 'Allied Health Professional' },
        { value: 'administrator', label: 'Administrator' },
        { value: 'patient', label: 'Patient' },
        { value: 'other', label: 'Other' }
      ]}
      bind:value={d.reporterRole}
      required
    />

    <TextInput label="Department" name="reporterDepartment" bind:value={d.reporterDepartment} />

    <div class="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
      <TextInput
        label="Contact Phone"
        name="reporterContactPhone"
        bind:value={d.reporterContactPhone}
      />
      <TextInput
        label="Contact Email"
        name="reporterContactEmail"
        type="email"
        bind:value={d.reporterContactEmail}
      />
    </div>
  {/if}

  <TextInput label="Facility Name" name="facilityName" bind:value={d.facilityName} required />
  <TextInput label="Ward / Unit" name="facilityWard" bind:value={d.facilityWard} />
  <TextInput label="Report Date" name="reportDate" type="date" bind:value={d.reportDate} required />
</Fieldset>
