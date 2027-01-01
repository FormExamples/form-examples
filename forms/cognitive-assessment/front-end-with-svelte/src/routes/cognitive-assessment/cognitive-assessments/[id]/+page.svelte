<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateMMSE } from '#lib/engine/mmse-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2ReferralInfo from '#lib/components/steps/Step2ReferralInfo.svelte';
  import Step3Orientation from '#lib/components/steps/Step3Orientation.svelte';
  import Step4Registration from '#lib/components/steps/Step4Registration.svelte';
  import Step5AttentionCalculation from '#lib/components/steps/Step5AttentionCalculation.svelte';
  import Step6Recall from '#lib/components/steps/Step6Recall.svelte';
  import Step7Language from '#lib/components/steps/Step7Language.svelte';
  import Step8RepetitionCommands from '#lib/components/steps/Step8RepetitionCommands.svelte';
  import Step9Visuospatial from '#lib/components/steps/Step9Visuospatial.svelte';
  import Step10FunctionalHistory from '#lib/components/steps/Step10FunctionalHistory.svelte';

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
    assessment.result = {
      ...calculateMMSE(assessment.data),
      additionalFlags: detectAdditionalFlags(assessment.data),
      timestamp: new Date().toISOString()
    };
    goto(`/cognitive-assessment/cognitive-assessments/${id}/report`);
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
    {isNew ? 'New cognitive assessment' : `Cognitive assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the MMSE score and impairment category are computed on submit.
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

  <Form novalidate label="Cognitive assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2ReferralInfo />
    </div>
    <div class="contents" data-step="3">
      <Step3Orientation />
    </div>
    <div class="contents" data-step="4">
      <Step4Registration />
    </div>
    <div class="contents" data-step="5">
      <Step5AttentionCalculation />
    </div>
    <div class="contents" data-step="6">
      <Step6Recall />
    </div>
    <div class="contents" data-step="7">
      <Step7Language />
    </div>
    <div class="contents" data-step="8">
      <Step8RepetitionCommands />
    </div>
    <div class="contents" data-step="9">
      <Step9Visuospatial />
    </div>
    <div class="contents" data-step="10">
      <Step10FunctionalHistory />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute MMSE &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
