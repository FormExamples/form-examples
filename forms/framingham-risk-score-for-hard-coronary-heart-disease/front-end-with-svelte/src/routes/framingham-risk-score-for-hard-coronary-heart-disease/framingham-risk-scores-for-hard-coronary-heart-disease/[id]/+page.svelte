<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateRisk } from '#lib/engine/risk-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1PatientInformation from '#lib/components/steps/Step1PatientInformation.svelte';
  import Step2Demographics from '#lib/components/steps/Step2Demographics.svelte';
  import Step3SmokingHistory from '#lib/components/steps/Step3SmokingHistory.svelte';
  import Step4BloodPressure from '#lib/components/steps/Step4BloodPressure.svelte';
  import Step5Cholesterol from '#lib/components/steps/Step5Cholesterol.svelte';
  import Step6MedicalHistory from '#lib/components/steps/Step6MedicalHistory.svelte';
  import Step7FamilyHistory from '#lib/components/steps/Step7FamilyHistory.svelte';
  import Step8LifestyleFactors from '#lib/components/steps/Step8LifestyleFactors.svelte';
  import Step9CurrentMedications from '#lib/components/steps/Step9CurrentMedications.svelte';
  import Step10ReviewCalculate from '#lib/components/steps/Step10ReviewCalculate.svelte';

  const plural = 'framingham-risk-scores-for-hard-coronary-heart-disease';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample assessment (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    if (assessment.id !== id) {
      assessment.loadForId(id, seed);
      errors = [];
    } else {
      // Back can reopen a submitted draft. Forward must not reuse its old grade.
      assessment.result = null;
    }
  });

  function validate(): boolean {
    const d = assessment.data;
    const found: { id: string; message: string }[] = [];
    const fieldErrors: Record<string, string> = {};
    if (d.patientInformation.fullName.trim() === '') {
      found.push({ id: 'step-1-fullName', message: 'Patient full name is required.' });
    }
    if (d.patientInformation.dateOfBirth === '') {
      found.push({ id: 'step-1-dateOfBirth', message: 'Date of birth is required.' });
    }
    if (d.demographics.age === null) {
      found.push({ id: 'step-2-age', message: 'Patient age is required for the calculation.' });
      fieldErrors['step-2-age'] = 'Enter the patient age';
    }
    if (!d.demographics.sex) {
      found.push({ id: 'step-2-sex', message: 'Patient sex is required for the calculation.' });
      fieldErrors['step-2-sex'] = 'Select the patient sex';
    }
    errors = found;
    assessment.errors = fieldErrors;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const additionalFlags = detectAdditionalFlags(assessment.data);
    assessment.result = {
      ...calculateRisk(assessment.data),
      additionalFlags,
      timestamp: new Date().toISOString()
    };
    goto(`/framingham-risk-score-for-hard-coronary-heart-disease/${plural}/${id}/report`);
  }

  function startOver() {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    assessment.reset();
    assessment.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New Framingham risk assessment' : `Framingham risk assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the 10-year hard CHD risk and category are computed on submit.
  </p>
  <FormProgress
    label="Assessment sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={assessment.data}
  />

  {#if errors.length > 0}
    <ErrorSummary title="Please fix the following before submitting" class="mb-6">
      <ul>
        {#each errors as e (e.id)}
          <li><a href={`#${e.id}`}>{e.message}</a></li>
        {/each}
      </ul>
    </ErrorSummary>
  {/if}

  <RestoreBanner show={assessment.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="Framingham risk assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PatientInformation />
    </div>
    <div class="contents" data-step="2">
      <Step2Demographics />
    </div>
    <div class="contents" data-step="3">
      <Step3SmokingHistory />
    </div>
    <div class="contents" data-step="4">
      <Step4BloodPressure />
    </div>
    <div class="contents" data-step="5">
      <Step5Cholesterol />
    </div>
    <div class="contents" data-step="6">
      <Step6MedicalHistory />
    </div>
    <div class="contents" data-step="7">
      <Step7FamilyHistory />
    </div>
    <div class="contents" data-step="8">
      <Step8LifestyleFactors />
    </div>
    <div class="contents" data-step="9">
      <Step9CurrentMedications />
    </div>
    <div class="contents" data-step="10">
      <Step10ReviewCalculate />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute risk &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
