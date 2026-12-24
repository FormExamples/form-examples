<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { YES_NO_OPTS } from '#lib/config/options.js';
  import { assessmentStore } from '#lib/stores/assessment.svelte.js';

  const d = assessmentStore.data;
</script>

<Fieldset legend="15. Optimization Plan by Domain">
  <p class="hint">
    What will be done for each triggered domain, and whether an onward referral has been made.
  </p>

  <Field label="Anaemia plan" inputId="plan-planAnaemia">
    <TextAreaInput
      autoResize
      id="plan-planAnaemia"
      label="Anaemia plan"
      rows={2}
      bind:value={d.plan.planAnaemia}
    />
  </Field>
  <Field label="Anaemia referral made" inputId="plan-referralAnaemia">
    <Select
      id="plan-referralAnaemia"
      label="Anaemia referral made"
      bind:value={d.plan.referralAnaemia}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Glycaemic control plan" inputId="plan-planGlycaemicControl">
    <TextAreaInput
      autoResize
      id="plan-planGlycaemicControl"
      label="Glycaemic control plan"
      rows={2}
      bind:value={d.plan.planGlycaemicControl}
    />
  </Field>
  <Field label="Glycaemic control referral made" inputId="plan-referralGlycaemicControl">
    <Select
      id="plan-referralGlycaemicControl"
      label="Glycaemic control referral made"
      bind:value={d.plan.referralGlycaemicControl}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Smoking plan" inputId="plan-planSmoking">
    <TextAreaInput
      autoResize
      id="plan-planSmoking"
      label="Smoking plan"
      rows={2}
      bind:value={d.plan.planSmoking}
    />
  </Field>
  <Field label="Smoking referral made" inputId="plan-referralSmoking">
    <Select
      id="plan-referralSmoking"
      label="Smoking referral made"
      bind:value={d.plan.referralSmoking}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Alcohol plan" inputId="plan-planAlcohol">
    <TextAreaInput
      autoResize
      id="plan-planAlcohol"
      label="Alcohol plan"
      rows={2}
      bind:value={d.plan.planAlcohol}
    />
  </Field>
  <Field label="Alcohol referral made" inputId="plan-referralAlcohol">
    <Select
      id="plan-referralAlcohol"
      label="Alcohol referral made"
      bind:value={d.plan.referralAlcohol}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Nutrition plan" inputId="plan-planNutrition">
    <TextAreaInput
      autoResize
      id="plan-planNutrition"
      label="Nutrition plan"
      rows={2}
      bind:value={d.plan.planNutrition}
    />
  </Field>
  <Field label="Nutrition referral made" inputId="plan-referralNutrition">
    <Select
      id="plan-referralNutrition"
      label="Nutrition referral made"
      bind:value={d.plan.referralNutrition}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Physical fitness plan" inputId="plan-planPhysicalFitness">
    <TextAreaInput
      autoResize
      id="plan-planPhysicalFitness"
      label="Physical fitness plan"
      rows={2}
      bind:value={d.plan.planPhysicalFitness}
    />
  </Field>
  <Field label="Physical fitness referral made" inputId="plan-referralPhysicalFitness">
    <Select
      id="plan-referralPhysicalFitness"
      label="Physical fitness referral made"
      bind:value={d.plan.referralPhysicalFitness}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Medication plan" inputId="plan-planMedication">
    <TextAreaInput
      autoResize
      id="plan-planMedication"
      label="Medication plan"
      rows={2}
      bind:value={d.plan.planMedication}
    />
  </Field>
  <Field label="Medication referral made" inputId="plan-referralMedication">
    <Select
      id="plan-referralMedication"
      label="Medication referral made"
      bind:value={d.plan.referralMedication}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Cardiorespiratory plan" inputId="plan-planCardiorespiratory">
    <TextAreaInput
      autoResize
      id="plan-planCardiorespiratory"
      label="Cardiorespiratory plan"
      rows={2}
      bind:value={d.plan.planCardiorespiratory}
    />
  </Field>
  <Field label="Cardiorespiratory referral made" inputId="plan-referralCardiorespiratory">
    <Select
      id="plan-referralCardiorespiratory"
      label="Cardiorespiratory referral made"
      bind:value={d.plan.referralCardiorespiratory}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Responsible clinician" inputId="plan-responsibleClinician">
    <TextInput
      id="plan-responsibleClinician"
      label="Responsible clinician"
      bind:value={d.plan.responsibleClinician}
    />
  </Field>
  <Field label="Plan agreed with the patient" inputId="plan-planAgreedWithPatient">
    <Select
      id="plan-planAgreedWithPatient"
      label="Plan agreed with the patient"
      bind:value={d.plan.planAgreedWithPatient}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Copy given to the patient" inputId="plan-planSharedWithPatient">
    <Select
      id="plan-planSharedWithPatient"
      label="Copy given to the patient"
      bind:value={d.plan.planSharedWithPatient}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Next review date" inputId="plan-nextReviewDate">
    <DateInput
      id="plan-nextReviewDate"
      label="Next review date"
      bind:value={d.plan.nextReviewDate}
    />
  </Field>
  <Field label="Plan notes" inputId="plan-planNotes">
    <TextAreaInput
      autoResize
      id="plan-planNotes"
      label="Plan notes"
      rows={3}
      bind:value={d.plan.planNotes}
    />
  </Field>
</Fieldset>
