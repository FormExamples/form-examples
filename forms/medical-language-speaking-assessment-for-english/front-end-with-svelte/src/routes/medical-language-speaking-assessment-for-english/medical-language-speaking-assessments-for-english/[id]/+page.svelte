<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeOET } from '#lib/engine/oet-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps, TOTAL_STEPS } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary, Progress } from '@lilydesignsystem/svelte-headless';
  import StepList from '@lilydesignsystem/svelte-headless/StepList';
  import StepListItem from '@lilydesignsystem/svelte-headless/StepListItem';

  import Step1CandidateDetails from '#lib/components/steps/Step1CandidateDetails.svelte';
  import Step2RolePlay1 from '#lib/components/steps/Step2RolePlay1.svelte';
  import Step3RolePlay2 from '#lib/components/steps/Step3RolePlay2.svelte';
  import Step4LinguisticCriteria from '#lib/components/steps/Step4LinguisticCriteria.svelte';
  import Step5ClinicalIndicatorsOverallGrade from '#lib/components/steps/Step5ClinicalIndicatorsOverallGrade.svelte';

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
    // Unrated criteria do not stop the report: it says which are missing.
    const required = [
      ['candidate-candidateId', d.candidate.candidateId, 'Candidate ID is required.'],
      ['candidate-candidateName', d.candidate.candidateName, 'Candidate name is required.'],
      ['candidate-examinerName', d.candidate.examinerName, 'Examiner name is required.'],
      ['candidate-testDate', d.candidate.testDate, 'Test date is required.'],
      [
        'rolePlay1-scenarioTitle',
        d.rolePlay1.scenarioTitle,
        'Role-play 1: scenario title is required.'
      ],
      [
        'rolePlay2-scenarioTitle',
        d.rolePlay2.scenarioTitle,
        'Role-play 2: scenario title is required.'
      ]
    ];
    for (const [id, value, message] of required) {
      if (value.trim() === '') found.push({ id, message });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const grading = gradeOET(assessment.data);
    assessment.result = {
      grading,
      additionalFlags: detectAdditionalFlags(assessment.data, grading),
      timestamp: new Date().toISOString()
    };
    goto(
      `/medical-language-speaking-assessment-for-english/medical-language-speaking-assessments-for-english/${id}/report`
    );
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
    {isNew ? 'New speaking assessment' : `Speaking assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the five sections; the grade and the 0-500 score are computed on submit.
  </p>
  <Progress label="Assessment sections" value={TOTAL_STEPS} max={TOTAL_STEPS} />
  <StepList label="Assessment sections" current={TOTAL_STEPS}>
    {#each steps as step (step.number)}
      <StepListItem status="finished" label={step.title}>{step.shortTitle}</StepListItem>
    {/each}
  </StepList>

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

  <Form novalidate label="Speaking assessment" onsubmit={submit}>
    <Step1CandidateDetails />
    <Step2RolePlay1 />
    <Step3RolePlay2 />
    <Step4LinguisticCriteria />
    <Step5ClinicalIndicatorsOverallGrade />

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
