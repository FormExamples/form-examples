<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeClimate } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2LeadershipManagement from '#lib/components/steps/Step2LeadershipManagement.svelte';
  import Step3PsychologicalSafety from '#lib/components/steps/Step3PsychologicalSafety.svelte';
  import Step4InclusionBelonging from '#lib/components/steps/Step4InclusionBelonging.svelte';
  import Step5Communication from '#lib/components/steps/Step5Communication.svelte';
  import Step6CollaborationTeamwork from '#lib/components/steps/Step6CollaborationTeamwork.svelte';
  import Step7RecognitionReward from '#lib/components/steps/Step7RecognitionReward.svelte';
  import Step8Wellbeing from '#lib/components/steps/Step8Wellbeing.svelte';
  import Step9CareerDevelopment from '#lib/components/steps/Step9CareerDevelopment.svelte';
  import Step10OverallClimate from '#lib/components/steps/Step10OverallClimate.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample response (existing id) or a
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
    if (d.demographics.department === '') {
      found.push({ id: 'department', message: 'Please choose a department / function.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeClimate(assessment.data);
    goto(`/workplace-climate-assessment/workplace-climate-assessments/${id}/report`);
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
    {isNew ? 'New workplace climate response' : `Workplace climate response ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Your responses are anonymous. Complete the ten short sections; the Workplace Climate Index and
    flagged issues are computed on submit.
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

  <Form novalidate label="Workplace climate assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2LeadershipManagement />
    </div>
    <div class="contents" data-step="3">
      <Step3PsychologicalSafety />
    </div>
    <div class="contents" data-step="4">
      <Step4InclusionBelonging />
    </div>
    <div class="contents" data-step="5">
      <Step5Communication />
    </div>
    <div class="contents" data-step="6">
      <Step6CollaborationTeamwork />
    </div>
    <div class="contents" data-step="7">
      <Step7RecognitionReward />
    </div>
    <div class="contents" data-step="8">
      <Step8Wellbeing />
    </div>
    <div class="contents" data-step="9">
      <Step9CareerDevelopment />
    </div>
    <div class="contents" data-step="10">
      <Step10OverallClimate />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute index &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
