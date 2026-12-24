<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, RadioGroup, TextInput } from '@lilydesignsystem/svelte-headless';

  const d = assessment.data.demographics;

  const sexOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' }
  ];

  const handOptions = [
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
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

  <Field
    label="Occupation"
    inputId="occupation"
    description="e.g., Construction worker, Office clerk, Retired"
  >
    <TextInput
      id="occupation"
      aria-describedby="occupation-desc"
      label="Occupation"
      bind:value={d.occupation}
    />
  </Field>

  <Field label="Dominant Hand" required>
    <RadioGroup label="Dominant Hand">
      {#each handOptions as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="dominantHand"
            value={opt.value}
            bind:group={d.dominantHand}
            required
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
