<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateErrorGrade } from '#lib/engine/error-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import { Button, ErrorSummary, Form } from '@lilydesignsystem/svelte-headless';

  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2IncidentDetails from '#lib/components/steps/Step2IncidentDetails.svelte';
  import Step3PatientInvolvement from '#lib/components/steps/Step3PatientInvolvement.svelte';
  import Step4ErrorClassification from '#lib/components/steps/Step4ErrorClassification.svelte';
  import Step5ContributingFactors from '#lib/components/steps/Step5ContributingFactors.svelte';
  import Step6ImmediateActions from '#lib/components/steps/Step6ImmediateActions.svelte';
  import Step7PatientOutcome from '#lib/components/steps/Step7PatientOutcome.svelte';
  import Step8RootCauseAnalysis from '#lib/components/steps/Step8RootCauseAnalysis.svelte';
  import Step9CorrectiveActions from '#lib/components/steps/Step9CorrectiveActions.svelte';
  import Step10ReportingFollowup from '#lib/components/steps/Step10ReportingFollowup.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample report (existing id) or a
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
    if (d.demographics.facilityName.trim() === '') {
      found.push({ id: 'facilityName', message: 'Facility name is required.' });
    }
    if (d.demographics.reportDate === '') {
      found.push({ id: 'reportDate', message: 'Report date is required.' });
    }
    if (d.incidentDetails.incidentDate === '') {
      found.push({ id: 'incidentDate', message: 'Incident date is required.' });
    }
    if (d.incidentDetails.incidentSummary.trim() === '') {
      found.push({ id: 'incidentSummary', message: 'Incident summary is required.' });
    }
    if (d.errorClassification.errorType === '') {
      found.push({ id: 'errorType', message: 'Error type is required.' });
    }
    if (d.errorClassification.whoSeverity === '') {
      found.push({ id: 'whoSeverity', message: 'WHO severity is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateErrorGrade(assessment.data);
    goto(`/medical-error-report/medical-error-reports/${id}/report`);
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
    {isNew ? 'New medical error report' : `Medical error report ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the WHO severity, NCC MERP category, and overall risk are computed on
    submit.
  </p>
  <FormProgress
    label="Report sections"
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

  <Form label="Medical error report" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2IncidentDetails />
    </div>
    <div class="contents" data-step="3">
      <Step3PatientInvolvement />
    </div>
    <div class="contents" data-step="4">
      <Step4ErrorClassification />
    </div>
    <div class="contents" data-step="5">
      <Step5ContributingFactors />
    </div>
    <div class="contents" data-step="6">
      <Step6ImmediateActions />
    </div>
    <div class="contents" data-step="7">
      <Step7PatientOutcome />
    </div>
    <div class="contents" data-step="8">
      <Step8RootCauseAnalysis />
    </div>
    <div class="contents" data-step="9">
      <Step9CorrectiveActions />
    </div>
    <div class="contents" data-step="10">
      <Step10ReportingFollowup />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Classify &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
