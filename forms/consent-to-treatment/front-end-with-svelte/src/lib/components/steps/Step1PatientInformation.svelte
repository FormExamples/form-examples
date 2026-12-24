<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, RadioGroup, TextInput } from '@lilydesignsystem/svelte-headless';

  const p = assessment.data.patientInformation;

  const sexOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' }
  ];
</script>

<Fieldset legend="Patient Information">
  <p class="hint">Personal details and emergency contact information.</p>

  <div class="field-grid">
    <Field label="Given Name" required inputId="givenName">
      <TextInput id="givenName" label="Given Name" required bind:value={p.givenName} />
    </Field>
    <Field label="Family Name" required inputId="familyName">
      <TextInput id="familyName" label="Family Name" required bind:value={p.familyName} />
    </Field>
  </div>

  <Field label="Date of Birth" required inputId="dob">
    <DateInput id="dob" label="Date of Birth" required bind:value={p.dob} />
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
            bind:group={p.sex}
            required
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  <Field label="NHS Number" required inputId="nhsNumber" description="Format: 000 000 0000">
    <TextInput
      id="nhsNumber"
      aria-describedby="nhsNumber-desc"
      label="NHS Number"
      required
      bind:value={p.nhsNumber}
    />
  </Field>

  <Field label="Address" required inputId="address">
    <TextInput id="address" label="Address" required bind:value={p.address} />
  </Field>

  <Field label="Phone Number" required inputId="phone">
    <TextInput id="phone" label="Phone Number" required bind:value={p.phone} />
  </Field>

  <div class="field-grid">
    <Field label="Emergency Contact Name" required inputId="emergencyContact">
      <TextInput
        id="emergencyContact"
        label="Emergency Contact Name"
        required
        bind:value={p.emergencyContact}
      />
    </Field>
    <Field label="Emergency Contact Phone" required inputId="emergencyContactPhone">
      <TextInput
        id="emergencyContactPhone"
        label="Emergency Contact Phone"
        required
        bind:value={p.emergencyContactPhone}
      />
    </Field>
  </div>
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
