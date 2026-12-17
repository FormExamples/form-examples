<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, RadioGroup, TextInput } from '@lilydesignsystem/svelte-headless';

  const d = assessment.data.demographics;

  const sexOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' }
  ];
</script>

<Fieldset legend="Demographics">
  <p class="hint">Basic patient information and emergency contact.</p>

  <div class="field-grid">
    <Field label="First Name" required inputId="firstName">
      <TextInput id="firstName" label="First Name" required bind:value={d.firstName} />
    </Field>
    <Field label="Last Name" required inputId="lastName">
      <TextInput id="lastName" label="Last Name" required bind:value={d.lastName} />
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

  <Field label="Emergency Contact Name" required inputId="emergencyName">
    <TextInput
      id="emergencyName"
      label="Emergency Contact Name"
      required
      bind:value={d.emergencyContactName}
    />
  </Field>
  <Field label="Emergency Contact Phone" required inputId="emergencyPhone">
    <TextInput
      id="emergencyPhone"
      label="Emergency Contact Phone"
      required
      bind:value={d.emergencyContactPhone}
    />
  </Field>
  <Field label="Emergency Contact Relationship" required inputId="emergencyRelationship">
    <TextInput
      id="emergencyRelationship"
      label="Emergency Contact Relationship"
      required
      bind:value={d.emergencyContactRelationship}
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
</style>
