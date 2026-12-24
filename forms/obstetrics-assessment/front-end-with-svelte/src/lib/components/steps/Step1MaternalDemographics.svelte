<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateBMI, bmiCategory, calculateAge } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const d = assessment.data.maternalDemographics;

  $effect(() => {
    assessment.data.maternalDemographics.bmi = calculateBMI(d.weight, d.height);
  });

  // Work out the age only when the date of birth changes, so an age typed over it stays.
  function setAge() {
    const age = calculateAge(d.dateOfBirth);
    if (age != null) d.ageAtBooking = age;
  }

  const ethnicityOptions = [
    { value: 'white-british', label: 'White - British' },
    { value: 'white-other', label: 'White - other' },
    { value: 'asian-indian', label: 'Asian - Indian' },
    { value: 'asian-pakistani', label: 'Asian - Pakistani' },
    { value: 'asian-bangladeshi', label: 'Asian - Bangladeshi' },
    { value: 'asian-other', label: 'Asian - other' },
    { value: 'black-african', label: 'Black - African' },
    { value: 'black-caribbean', label: 'Black - Caribbean' },
    { value: 'black-other', label: 'Black - other' },
    { value: 'mixed', label: 'Mixed / multiple' },
    { value: 'other', label: 'Other' },
    { value: 'prefer-not-to-say', label: 'Prefer not to say' }
  ];
  const partnerOptions = [
    { value: 'married-cohabiting', label: 'Married / cohabiting' },
    { value: 'single', label: 'Single' },
    { value: 'separated', label: 'Separated / divorced' },
    { value: 'widowed', label: 'Widowed' },
    { value: 'prefer-not-to-say', label: 'Prefer not to say' }
  ];
</script>

<Fieldset legend="Maternal Demographics">
  <p class="hint">Basic patient information.</p>

  <div class="field-grid">
    <Field label="Given Name" required inputId="givenName">
      <TextInput id="givenName" label="Given Name" required bind:value={d.givenName} />
    </Field>
    <Field label="Family Name" required inputId="familyName">
      <TextInput id="familyName" label="Family Name" required bind:value={d.familyName} />
    </Field>
  </div>

  <div class="field-grid">
    <Field label="Date of Birth" required inputId="dob">
      <DateInput
        id="dob"
        label="Date of Birth"
        required
        bind:value={d.dateOfBirth}
        onchange={setAge}
      />
    </Field>
    <Field
      label="Age at booking (years)"
      inputId="ageAtBooking"
      description="Auto-derived from date of birth"
    >
      <NumberInput
        id="ageAtBooking"
        aria-describedby="ageAtBooking-desc"
        label="Age at booking"
        min={10}
        max={60}
        bind:value={d.ageAtBooking}
      />
    </Field>
  </div>

  <Field label="Ethnicity" inputId="ethnicity">
    <Select id="ethnicity" label="Ethnicity" bind:value={d.ethnicity}>
      <option value="">— Select —</option>
      {#each ethnicityOptions as opt (opt.value)}
        <option value={opt.value}>{opt.label}</option>
      {/each}
    </Select>
  </Field>

  <div class="field-grid field-grid-3">
    <Field label="Weight (kg)" inputId="weight">
      <NumberInput id="weight" label="Weight" min={30} max={250} step={0.1} bind:value={d.weight} />
    </Field>
    <Field label="Height (cm)" inputId="height">
      <NumberInput id="height" label="Height" min={100} max={220} bind:value={d.height} />
    </Field>
    <Field label="BMI" description="Auto-calculated">
      {#if d.bmi}
        <p class="bmi-value">{d.bmi} <span class="bmi-cat">({bmiCategory(d.bmi)})</span></p>
      {:else}
        <p class="bmi-value bmi-empty">—</p>
      {/if}
    </Field>
  </div>

  <div class="field-grid">
    <Field label="Occupation" inputId="occupation">
      <TextInput id="occupation" label="Occupation" bind:value={d.occupation} />
    </Field>
    <Field label="Partner / support status" inputId="partnerStatus">
      <Select id="partnerStatus" label="Partner / support status" bind:value={d.partnerStatus}>
        <option value="">— Select —</option>
        {#each partnerOptions as opt (opt.value)}
          <option value={opt.value}>{opt.label}</option>
        {/each}
      </Select>
    </Field>
  </div>
</Fieldset>

<style>
  .field-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  .field-grid.field-grid-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (max-width: 640px) {
    .field-grid,
    .field-grid.field-grid-3 {
      grid-template-columns: 1fr;
    }
  }
  .bmi-value {
    margin: 0;
    font-weight: 500;
  }
  .bmi-cat {
    color: var(--color-muted);
    font-weight: 400;
  }
  .bmi-empty {
    color: var(--color-muted);
  }
</style>
