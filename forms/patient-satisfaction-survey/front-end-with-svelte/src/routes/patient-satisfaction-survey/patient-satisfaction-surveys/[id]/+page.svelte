<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateSatisfactionGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2VisitDetails from '#lib/components/steps/Step2VisitDetails.svelte';
  import Step3AccessWaitingTimes from '#lib/components/steps/Step3AccessWaitingTimes.svelte';
  import Step4CommunicationInformation from '#lib/components/steps/Step4CommunicationInformation.svelte';
  import Step5ClinicalCareQuality from '#lib/components/steps/Step5ClinicalCareQuality.svelte';
  import Step6StaffAttitude from '#lib/components/steps/Step6StaffAttitude.svelte';
  import Step7EnvironmentFacilities from '#lib/components/steps/Step7EnvironmentFacilities.svelte';
  import Step8DischargeFollowUp from '#lib/components/steps/Step8DischargeFollowUp.svelte';
  import Step9OverallExperience from '#lib/components/steps/Step9OverallExperience.svelte';
  import Step10CommentsSuggestions from '#lib/components/steps/Step10CommentsSuggestions.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample survey (existing id) or a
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
    if (d.visitDetails.visitDate === '') {
      found.push({ id: 'visitDate', message: 'Visit date is required.' });
    }
    if (d.overallExperience.overallSatisfaction === null) {
      found.push({
        id: 'overallSatisfaction',
        message: 'Overall satisfaction rating is required.'
      });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateSatisfactionGrade(assessment.data);
    goto(`/patient-satisfaction-survey/patient-satisfaction-surveys/${id}/report`);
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
    {isNew ? 'New patient satisfaction survey' : `Patient satisfaction survey ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the normalized satisfaction score and category are computed on
    submit.
  </p>
  <FormProgress
    label="Survey sections"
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

  <Form novalidate label="Patient satisfaction survey" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2VisitDetails />
    </div>
    <div class="contents" data-step="3">
      <Step3AccessWaitingTimes />
    </div>
    <div class="contents" data-step="4">
      <Step4CommunicationInformation />
    </div>
    <div class="contents" data-step="5">
      <Step5ClinicalCareQuality />
    </div>
    <div class="contents" data-step="6">
      <Step6StaffAttitude />
    </div>
    <div class="contents" data-step="7">
      <Step7EnvironmentFacilities />
    </div>
    <div class="contents" data-step="8">
      <Step8DischargeFollowUp />
    </div>
    <div class="contents" data-step="9">
      <Step9OverallExperience />
    </div>
    <div class="contents" data-step="10">
      <Step10CommentsSuggestions />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
