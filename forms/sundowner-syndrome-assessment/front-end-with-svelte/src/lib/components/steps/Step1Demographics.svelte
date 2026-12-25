<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateAge } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, RadioGroup, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const d = assessment.data.demographics;

  // Work out the age only when the date of birth changes, so an age typed over it stays.
  function setAge() {
    d.ageYears = calculateAge(d.dateOfBirth);
  }

  const sexOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' }
  ];
</script>

<Fieldset legend="Demographics">
  <p class="hint">Basic patient information.</p>

  <div class="field-grid">
    <Field label="Given name" required inputId="givenName">
      <TextInput id="givenName" label="Given name" required bind:value={d.givenName} />
    </Field>
    <Field label="Family name" required inputId="familyName">
      <TextInput id="familyName" label="Family name" required bind:value={d.familyName} />
    </Field>
  </div>

  <div class="field-grid field-grid-3">
    <Field label="Date of birth" required inputId="dob">
      <DateInput
        id="dob"
        label="Date of birth"
        required
        bind:value={d.dateOfBirth}
        onchange={setAge}
      />
    </Field>
    <Field label="Age (years)" description="Auto-calculated, or override" inputId="ageYears">
      <NumberInput
        id="ageYears"
        aria-describedby="ageYears-desc"
        label="Age"
        min={0}
        max={130}
        bind:value={d.ageYears}
      />
    </Field>
    <Field label="Sex" required>
      <RadioGroup label="Sex">
        {#each sexOptions as opt (opt.value)}
          <label>
            <input
              type="radio"
              class="radio-input"
              name="sex"
              value={opt.value}
              bind:group={d.sex}
              required
            />
            {opt.label}
          </label>
        {/each}
      </RadioGroup>
    </Field>
  </div>

  <Field
    label="Primary diagnosis"
    description="e.g. Alzheimer's disease, vascular dementia"
    inputId="primaryDiagnosis"
  >
    <TextInput
      id="primaryDiagnosis"
      aria-describedby="primaryDiagnosis-desc"
      label="Primary diagnosis"
      bind:value={d.primaryDiagnosis}
    />
  </Field>

  <Field
    label="Care setting"
    description="e.g. home, residential care, hospital ward"
    inputId="careSetting"
  >
    <TextInput
      id="careSetting"
      aria-describedby="careSetting-desc"
      label="Care setting"
      bind:value={d.careSetting}
    />
  </Field>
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
</style>
