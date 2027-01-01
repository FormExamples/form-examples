<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeGenetics } from '#lib/engine/genetics-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1ProbandDemographics from '#lib/components/steps/Step1ProbandDemographics.svelte';
  import Step2PresentingConcern from '#lib/components/steps/Step2PresentingConcern.svelte';
  import Step3PersonalMedicalHistory from '#lib/components/steps/Step3PersonalMedicalHistory.svelte';
  import Step4FamilyPedigree from '#lib/components/steps/Step4FamilyPedigree.svelte';
  import Step5ConsanguinityAncestry from '#lib/components/steps/Step5ConsanguinityAncestry.svelte';
  import Step6TargetedRiskScoring from '#lib/components/steps/Step6TargetedRiskScoring.svelte';
  import Step7PriorGeneticTesting from '#lib/components/steps/Step7PriorGeneticTesting.svelte';
  import Step8PatientUnderstandingConcerns from '#lib/components/steps/Step8PatientUnderstandingConcerns.svelte';
  import Step9RecommendationReferralPlan from '#lib/components/steps/Step9RecommendationReferralPlan.svelte';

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
    if (d.probandDemographics.givenName.trim() === '') {
      found.push({ id: 'givenName', message: 'Proband given name is required.' });
    }
    if (d.probandDemographics.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Proband family name is required.' });
    }
    if (d.probandDemographics.dateOfBirth === '') {
      found.push({ id: 'dob', message: 'Date of birth is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeGenetics(assessment.data);
    goto(`/genetics-assessment/genetics-assessments/${id}/report`);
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
    {isNew ? 'New genetics assessment' : `Genetics assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; the Manchester / Bethesda / PREMM5 scores and overall genetic risk
    are computed on submit.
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

  <Form novalidate label="Genetics assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1ProbandDemographics />
    </div>
    <div class="contents" data-step="2">
      <Step2PresentingConcern />
    </div>
    <div class="contents" data-step="3">
      <Step3PersonalMedicalHistory />
    </div>
    <div class="contents" data-step="4">
      <Step4FamilyPedigree />
    </div>
    <div class="contents" data-step="5">
      <Step5ConsanguinityAncestry />
    </div>
    <div class="contents" data-step="6">
      <Step6TargetedRiskScoring />
    </div>
    <div class="contents" data-step="7">
      <Step7PriorGeneticTesting />
    </div>
    <div class="contents" data-step="8">
      <Step8PatientUnderstandingConcerns />
    </div>
    <div class="contents" data-step="9">
      <Step9RecommendationReferralPlan />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute risk &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
