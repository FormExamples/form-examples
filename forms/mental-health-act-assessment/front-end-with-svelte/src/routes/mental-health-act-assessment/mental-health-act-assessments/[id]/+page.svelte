<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeMentalHealthActAssessment } from '#lib/engine/mha-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Context from '#lib/components/steps/Step1Context.svelte';
  import Step2Identification from '#lib/components/steps/Step2Identification.svelte';
  import Step3Professionals from '#lib/components/steps/Step3Professionals.svelte';
  import Step4MentalDisorder from '#lib/components/steps/Step4MentalDisorder.svelte';
  import Step5Risk from '#lib/components/steps/Step5Risk.svelte';
  import Step6LeastRestrictive from '#lib/components/steps/Step6LeastRestrictive.svelte';
  import Step7Treatment from '#lib/components/steps/Step7Treatment.svelte';
  import Step8NearestRelative from '#lib/components/steps/Step8NearestRelative.svelte';
  import Step9Recommendation from '#lib/components/steps/Step9Recommendation.svelte';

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
    if (d.identification.personIdentifier.trim() === '') {
      found.push({
        id: 'identification-personIdentifier',
        message: 'Person identifier is required.'
      });
    }
    if (d.recommendation.recommendedSection === '') {
      found.push({
        id: 'recommendation-recommendedSection',
        message: 'A recommended section (or None) is required.'
      });
    }
    if (d.recommendation.outcome === '') {
      found.push({ id: 'recommendation-outcome', message: 'An outcome is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeMentalHealthActAssessment(assessment.data);
    goto(`/mental-health-act-assessment/mental-health-act-assessments/${id}/report`);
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
    {isNew ? 'New Mental Health Act assessment' : `MHA assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; the section classification, completeness status, and urgency are
    computed on submit. This is a documentation instrument — there is no numeric score and no
    automated decision to detain.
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

  <Form novalidate label="Mental Health Act assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Context />
    </div>
    <div class="contents" data-step="2">
      <Step2Identification />
    </div>
    <div class="contents" data-step="3">
      <Step3Professionals />
    </div>
    <div class="contents" data-step="4">
      <Step4MentalDisorder />
    </div>
    <div class="contents" data-step="5">
      <Step5Risk />
    </div>
    <div class="contents" data-step="6">
      <Step6LeastRestrictive />
    </div>
    <div class="contents" data-step="7">
      <Step7Treatment />
    </div>
    <div class="contents" data-step="8">
      <Step8NearestRelative />
    </div>
    <div class="contents" data-step="9">
      <Step9Recommendation />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Validate &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
