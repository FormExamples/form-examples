<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradePsychomotor } from '#lib/engine/psychomotor-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1CandidateExaminerScenario from '#lib/components/steps/Step1CandidateExaminerScenario.svelte';
  import Step2SceneSizeUp from '#lib/components/steps/Step2SceneSizeUp.svelte';
  import Step3PrimarySurvey from '#lib/components/steps/Step3PrimarySurvey.svelte';
  import Step4HistorySecondaryAssessment from '#lib/components/steps/Step4HistorySecondaryAssessment.svelte';
  import Step5Reassessment from '#lib/components/steps/Step5Reassessment.svelte';
  import Step6CriticalCriteriaReview from '#lib/components/steps/Step6CriticalCriteriaReview.svelte';

  const plural = 'emergency-medical-technician-psychomotor-examinations';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample examination (existing id) or a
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
    if (d.candidateExaminerScenario.candidateFamilyName.trim() === '') {
      found.push({ id: 'candidateFamilyName', message: 'Candidate last name is required.' });
    }
    if (d.candidateExaminerScenario.sessionDate === '') {
      found.push({ id: 'sessionDate', message: 'Session date is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradePsychomotor(assessment.data);
    goto(`/emergency-medical-technician-psychomotor-examination/${plural}/${id}/report`);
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
    {isNew ? 'New psychomotor examination' : `Psychomotor examination ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Mark each of the six sections; the Pass / Fail outcome, points, and critical-criteria result are
    computed on submit.
  </p>
  <FormProgress
    label="Examination sections"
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

  <Form novalidate label="Psychomotor examination" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1CandidateExaminerScenario />
    </div>
    <div class="contents" data-step="2">
      <Step2SceneSizeUp />
    </div>
    <div class="contents" data-step="3">
      <Step3PrimarySurvey />
    </div>
    <div class="contents" data-step="4">
      <Step4HistorySecondaryAssessment />
    </div>
    <div class="contents" data-step="5">
      <Step5Reassessment />
    </div>
    <div class="contents" data-step="6">
      <Step6CriticalCriteriaReview />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute result &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
