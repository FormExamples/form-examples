<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeAssessment } from '#lib/engine/oet-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1CandidateDetails from '#lib/components/steps/Step1CandidateDetails.svelte';
  import Step2RolePlay1 from '#lib/components/steps/Step2RolePlay1.svelte';
  import Step3RolePlay2 from '#lib/components/steps/Step3RolePlay2.svelte';
  import Step4AssessmentCriteria from '#lib/components/steps/Step4AssessmentCriteria.svelte';
  import Step5OverallFeedback from '#lib/components/steps/Step5OverallFeedback.svelte';

  const plural = 'medical-language-speaking-assessments-for-cymraeg';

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
    if (d.candidate.candidateId.trim() === '') {
      found.push({ id: 'candidateId', message: 'Candidate ID is required.' });
    }
    if (d.candidate.candidateName.trim() === '') {
      found.push({ id: 'candidateName', message: 'Candidate name is required.' });
    }
    if (d.candidate.examinerName.trim() === '') {
      found.push({ id: 'examinerName', message: 'Examiner name is required.' });
    }
    if (d.candidate.testDate === '') {
      found.push({ id: 'testDate', message: 'Test date is required.' });
    }
    if (d.rolePlay1.scenarioTitle.trim() === '') {
      found.push({ id: 'rp1ScenarioTitle', message: 'Role-play 1 scenario title is required.' });
    }
    if (d.rolePlay2.scenarioTitle.trim() === '') {
      found.push({ id: 'rp2ScenarioTitle', message: 'Role-play 2 scenario title is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeAssessment(assessment.data);
    goto(`/medical-language-speaking-assessment-for-cymraeg/${plural}/${id}/report`);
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
    {isNew ? 'New Cymraeg clinical-speaking assessment' : `Cymraeg assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the five sections; the CEFR-mapped grade and scaled score are computed on submit.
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

  <Form novalidate label="Cymraeg clinical-speaking assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1CandidateDetails />
    </div>
    <div class="contents" data-step="2">
      <Step2RolePlay1 />
    </div>
    <div class="contents" data-step="3">
      <Step3RolePlay2 />
    </div>
    <div class="contents" data-step="4">
      <Step4AssessmentCriteria />
    </div>
    <div class="contents" data-step="5">
      <Step5OverallFeedback />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
