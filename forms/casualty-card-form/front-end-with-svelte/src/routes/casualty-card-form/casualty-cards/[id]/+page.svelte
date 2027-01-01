<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateNEWS2 } from '#lib/engine/news2-calculator.js';
  import { detectFlaggedIssues } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2NextOfKinGP from '#lib/components/steps/Step2NextOfKinGP.svelte';
  import Step3ArrivalTriage from '#lib/components/steps/Step3ArrivalTriage.svelte';
  import Step4PresentingComplaint from '#lib/components/steps/Step4PresentingComplaint.svelte';
  import Step5PainAssessment from '#lib/components/steps/Step5PainAssessment.svelte';
  import Step6MedicalHistory from '#lib/components/steps/Step6MedicalHistory.svelte';
  import Step7VitalSigns from '#lib/components/steps/Step7VitalSigns.svelte';
  import Step8PrimarySurvey from '#lib/components/steps/Step8PrimarySurvey.svelte';
  import Step9ClinicalExamination from '#lib/components/steps/Step9ClinicalExamination.svelte';
  import Step10Investigations from '#lib/components/steps/Step10Investigations.svelte';
  import Step11Treatment from '#lib/components/steps/Step11Treatment.svelte';
  import Step12AssessmentPlan from '#lib/components/steps/Step12AssessmentPlan.svelte';
  import Step13Disposition from '#lib/components/steps/Step13Disposition.svelte';
  import Step14SafeguardingConsent from '#lib/components/steps/Step14SafeguardingConsent.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample card (existing id) or a blank
  // draft (new).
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
    if (d.demographics.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.demographics.dateOfBirth === '') {
      found.push({ id: 'dateOfBirth', message: 'Date of birth is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const news2 = calculateNEWS2(assessment.data.vitalSigns);
    assessment.result = {
      news2,
      flaggedIssues: detectFlaggedIssues(assessment.data, news2),
      timestamp: new Date().toISOString()
    };
    goto(`/casualty-card-form/casualty-cards/${id}/report`);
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
    {isNew ? 'New casualty card' : `Casualty card ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the fourteen sections; the NEWS2 score and clinical response are computed on submit.
  </p>
  <FormProgress
    label="Casualty card sections"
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

  <Form novalidate label="Casualty card" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2NextOfKinGP />
    </div>
    <div class="contents" data-step="3">
      <Step3ArrivalTriage />
    </div>
    <div class="contents" data-step="4">
      <Step4PresentingComplaint />
    </div>
    <div class="contents" data-step="5">
      <Step5PainAssessment />
    </div>
    <div class="contents" data-step="6">
      <Step6MedicalHistory />
    </div>
    <div class="contents" data-step="7">
      <Step7VitalSigns />
    </div>
    <div class="contents" data-step="8">
      <Step8PrimarySurvey />
    </div>
    <div class="contents" data-step="9">
      <Step9ClinicalExamination />
    </div>
    <div class="contents" data-step="10">
      <Step10Investigations />
    </div>
    <div class="contents" data-step="11">
      <Step11Treatment />
    </div>
    <div class="contents" data-step="12">
      <Step12AssessmentPlan />
    </div>
    <div class="contents" data-step="13">
      <Step13Disposition />
    </div>
    <div class="contents" data-step="14">
      <Step14SafeguardingConsent />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute NEWS2 &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
