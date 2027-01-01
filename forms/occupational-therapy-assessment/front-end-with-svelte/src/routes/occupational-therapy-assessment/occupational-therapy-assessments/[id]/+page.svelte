<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeAssessment } from '#lib/engine/copm-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import { Button, ErrorSummary, Form } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2ReferralInfo from '#lib/components/steps/Step2ReferralInfo.svelte';
  import Step3SelfCareActivities from '#lib/components/steps/Step3SelfCareActivities.svelte';
  import Step4ProductivityActivities from '#lib/components/steps/Step4ProductivityActivities.svelte';
  import Step5LeisureActivities from '#lib/components/steps/Step5LeisureActivities.svelte';
  import Step6PerformanceRatings from '#lib/components/steps/Step6PerformanceRatings.svelte';
  import Step7SatisfactionRatings from '#lib/components/steps/Step7SatisfactionRatings.svelte';
  import Step8EnvironmentalFactors from '#lib/components/steps/Step8EnvironmentalFactors.svelte';
  import Step9PhysicalCognitiveStatus from '#lib/components/steps/Step9PhysicalCognitiveStatus.svelte';
  import Step10GoalsPriorities from '#lib/components/steps/Step10GoalsPriorities.svelte';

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
    if (d.demographics.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.demographics.dateOfBirth === '') {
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
    assessment.result = gradeAssessment(assessment.data);
    goto(`/occupational-therapy-assessment/occupational-therapy-assessments/${id}/report`);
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
    {isNew ? 'New occupational therapy assessment' : `Occupational therapy assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the COPM performance and satisfaction scores are computed on submit.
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

  <Form label="Occupational therapy assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2ReferralInfo />
    </div>
    <div class="contents" data-step="3">
      <Step3SelfCareActivities />
    </div>
    <div class="contents" data-step="4">
      <Step4ProductivityActivities />
    </div>
    <div class="contents" data-step="5">
      <Step5LeisureActivities />
    </div>
    <div class="contents" data-step="6">
      <Step6PerformanceRatings />
    </div>
    <div class="contents" data-step="7">
      <Step7SatisfactionRatings />
    </div>
    <div class="contents" data-step="8">
      <Step8EnvironmentalFactors />
    </div>
    <div class="contents" data-step="9">
      <Step9PhysicalCognitiveStatus />
    </div>
    <div class="contents" data-step="10">
      <Step10GoalsPriorities />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute scores &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
