<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import TextInput from '#lib/components/ui/TextInput.svelte';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import RadioGroup from '#lib/components/ui/RadioGroup.svelte';

  const d = assessment.data.demographics;
</script>

<Fieldset title="Demographics" description="Basic personal and employment information">
  <div class="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
    <TextInput label="Given Name" name="givenName" bind:value={d.givenName} required />
    <TextInput label="Family Name" name="familyName" bind:value={d.familyName} required />
  </div>

  <TextInput label="Date of Birth" name="dob" type="date" bind:value={d.dateOfBirth} required />

  <RadioGroup
    label="Sex"
    name="sex"
    options={[
      { value: 'male', label: 'Male' },
      { value: 'female', label: 'Female' },
      { value: 'other', label: 'Other' }
    ]}
    bind:value={d.sex}
    required
  />

  <TextInput label="Occupation" name="occupation" bind:value={d.occupation} required />

  <div class="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
    <TextInput label="Employer" name="employer" bind:value={d.employer} />
    <TextInput label="Job Title" name="jobTitle" bind:value={d.jobTitle} required />
  </div>

  <NumberInput
    label="Years in Current Role"
    name="yearsInRole"
    bind:value={d.yearsInRole}
    min={0}
    max={60}
  />
</Fieldset>
