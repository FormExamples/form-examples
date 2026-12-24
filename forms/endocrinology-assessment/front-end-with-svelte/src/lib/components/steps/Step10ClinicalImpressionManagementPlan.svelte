<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';

  const c = assessment.data.clinicalImpression;
  const yesNo = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' }
  ];
</script>

<Fieldset legend="Clinical Impression & Management Plan">
  <p class="hint">Working diagnosis, investigations, management, and follow-up.</p>

  <Field label="Working diagnosis" inputId="workingDiagnosis">
    <TextAreaInput
      autoResize
      id="workingDiagnosis"
      label="Working diagnosis"
      rows={2}
      bind:value={c.workingDiagnosis}
    />
  </Field>

  <Field label="Differential diagnoses" inputId="differentialDiagnoses">
    <TextAreaInput
      autoResize
      id="differentialDiagnoses"
      label="Differential diagnoses"
      rows={2}
      bind:value={c.differentialDiagnoses}
    />
  </Field>

  <Field label="Investigations requested" inputId="investigationsRequested">
    <TextAreaInput
      autoResize
      id="investigationsRequested"
      label="Investigations requested"
      rows={2}
      bind:value={c.investigationsRequested}
    />
  </Field>

  <Field label="Management plan" inputId="managementPlan">
    <TextAreaInput
      autoResize
      id="managementPlan"
      label="Management plan"
      rows={3}
      bind:value={c.managementPlan}
    />
  </Field>

  <Field label="Follow-up plan" inputId="followUpPlan">
    <TextAreaInput
      autoResize
      id="followUpPlan"
      label="Follow-up plan"
      rows={2}
      bind:value={c.followUpPlan}
    />
  </Field>

  <Field label="Referral required">
    <RadioGroup label="Referral required">
      {#each yesNo as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="referralRequired"
            value={opt.value}
            bind:group={c.referralRequired}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  {#if c.referralRequired === 'yes'}
    <Field label="Referral specialty" inputId="referralSpecialty">
      <TextInput
        id="referralSpecialty"
        label="Referral specialty"
        placeholder="e.g. Pituitary MDT, Diabetes"
        bind:value={c.referralSpecialty}
      />
    </Field>
  {/if}

  <Field label="Clinician notes" inputId="clinicianNotes">
    <TextAreaInput
      autoResize
      id="clinicianNotes"
      label="Clinician notes"
      rows={3}
      bind:value={c.clinicianNotes}
    />
  </Field>
</Fieldset>
