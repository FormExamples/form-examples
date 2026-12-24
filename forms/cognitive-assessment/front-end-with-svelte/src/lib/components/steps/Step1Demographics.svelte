<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, RadioGroup, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const d = assessment.data.demographics;

  const sexOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' }
  ];

  const handednessOptions = [
    { value: 'right', label: 'Right' },
    { value: 'left', label: 'Left' },
    { value: 'ambidextrous', label: 'Ambidextrous' }
  ];
</script>

<Fieldset legend="Demographics">
  <p class="hint">Basic patient information.</p>

  <div class="field-grid">
    <Field label="Given Name" required inputId="givenName">
      <TextInput id="givenName" label="Given Name" required bind:value={d.givenName} />
    </Field>
    <Field label="Family Name" required inputId="familyName">
      <TextInput id="familyName" label="Family Name" required bind:value={d.familyName} />
    </Field>
  </div>

  <Field label="Date of Birth" required inputId="dob">
    <DateInput id="dob" label="Date of Birth" required bind:value={d.dateOfBirth} />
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

  <Field label="Education Level" required inputId="educationLevel">
    <Select id="educationLevel" label="Education Level" required bind:value={d.educationLevel}>
      <option value="">-- Select --</option>
      <option value="none">No formal education</option>
      <option value="primary">Primary school</option>
      <option value="secondary">Secondary school</option>
      <option value="university">University/College</option>
      <option value="postgraduate">Postgraduate</option>
    </Select>
  </Field>

  <Field label="Primary Language" required inputId="primaryLanguage">
    <TextInput
      id="primaryLanguage"
      label="Primary Language"
      required
      placeholder="e.g., English, Spanish, Mandarin..."
      bind:value={d.primaryLanguage}
    />
  </Field>

  <Field label="Handedness">
    <RadioGroup label="Handedness">
      {#each handednessOptions as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="handedness"
            value={opt.value}
            bind:group={d.handedness}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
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
</style>
