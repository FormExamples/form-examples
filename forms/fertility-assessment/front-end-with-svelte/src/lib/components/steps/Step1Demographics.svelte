<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, RadioGroup, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const d = assessment.data.demographics;

  const sexOptions = [
    { value: 'female', label: 'Female' },
    { value: 'male', label: 'Male' },
    { value: 'other', label: 'Other / prefer not to say' }
  ];
</script>

<Fieldset legend="Demographics">
  <p class="hint">Patient and (where applicable) partner details.</p>

  <h3 class="subsection-title">Patient</h3>

  <div class="field-grid">
    <Field label="Given Name" required inputId="demographics-patientGivenName">
      <TextInput
        id="demographics-patientGivenName"
        label="Given Name"
        required
        bind:value={d.patientGivenName}
      />
    </Field>
    <Field label="Family Name" required inputId="demographics-patientFamilyName">
      <TextInput
        id="demographics-patientFamilyName"
        label="Family Name"
        required
        bind:value={d.patientFamilyName}
      />
    </Field>
  </div>

  <Field label="Date of Birth" required inputId="demographics-patientDateOfBirth">
    <DateInput
      id="demographics-patientDateOfBirth"
      label="Date of Birth"
      required
      bind:value={d.patientDateOfBirth}
    />
  </Field>

  <Field label="Sex assigned at birth">
    <RadioGroup label="Sex assigned at birth">
      {#each sexOptions as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="patientSex"
            value={opt.value}
            bind:group={d.patientSex}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  <Field label="Ethnicity (optional)" inputId="demographics-ethnicity">
    <TextInput id="demographics-ethnicity" label="Ethnicity" bind:value={d.ethnicity} />
  </Field>

  <h3 class="subsection-title">Partner (if applicable)</h3>

  <div class="field-grid">
    <Field label="Partner Given Name" inputId="demographics-partnerGivenName">
      <TextInput
        id="demographics-partnerGivenName"
        label="Partner Given Name"
        bind:value={d.partnerGivenName}
      />
    </Field>
    <Field label="Partner Family Name" inputId="demographics-partnerFamilyName">
      <TextInput
        id="demographics-partnerFamilyName"
        label="Partner Family Name"
        bind:value={d.partnerFamilyName}
      />
    </Field>
  </div>

  <Field label="Partner Date of Birth" inputId="demographics-partnerDateOfBirth">
    <DateInput
      id="demographics-partnerDateOfBirth"
      label="Partner Date of Birth"
      bind:value={d.partnerDateOfBirth}
    />
  </Field>

  <Field label="Partner Sex assigned at birth">
    <RadioGroup label="Partner Sex assigned at birth">
      {#each sexOptions as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="partnerSex"
            value={opt.value}
            bind:group={d.partnerSex}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  <Field label="Relationship duration (years)" inputId="demographics-relationshipDuration">
    <NumberInput
      id="demographics-relationshipDuration"
      label="Relationship duration"
      min={0}
      max={70}
      bind:value={d.relationshipDuration}
    />
  </Field>
</Fieldset>

<style>
  .field-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  @media (max-width: 640px) {
    .field-grid {
      grid-template-columns: 1fr;
    }
  }
  .subsection-title {
    margin: 1.25rem 0 0.25rem;
    font-weight: 600;
  }
</style>
