<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Organization from '#lib/components/steps/Step1Organization.svelte';
  import Step2Manifesto from '#lib/components/steps/Step2Manifesto.svelte';
  import Step3PrinciplesA from '#lib/components/steps/Step3PrinciplesA.svelte';
  import Step4PrinciplesB from '#lib/components/steps/Step4PrinciplesB.svelte';
  import Step5PrinciplesC from '#lib/components/steps/Step5PrinciplesC.svelte';
  import Step6ScoreAndSignoff from '#lib/components/steps/Step6ScoreAndSignoff.svelte';

  const plural = 'agile-consulting-scorecards-for-hiring-help';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample scorecard (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    if (assessment.id !== id) {
      assessment.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = assessment.data;
    const found: { id: string; message: string }[] = [];
    if (d.organization.organizationName.trim() === '') {
      found.push({ id: 'organizationName', message: 'Organization name is required.' });
    }
    if (d.respondent.respondentName.trim() === '') {
      found.push({ id: 'respondentName', message: 'Respondent name is required.' });
    }
    if (d.assessment.assessmentDate === '') {
      found.push({ id: 'assessmentDate', message: 'Assessment date is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    goto(`/agile-consulting-scorecard-for-hiring-help/${plural}/${id}/report`);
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
    {isNew ? 'New agile consulting scorecard' : `Agile consulting scorecard ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the six sections; the 0–16 score and readiness band are computed as you go.
  </p>
  <FormProgress
    label="Scorecard sections"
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

  <Form novalidate label="Agile consulting scorecard" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Organization />
    </div>
    <div class="contents" data-step="2">
      <Step2Manifesto />
    </div>
    <div class="contents" data-step="3">
      <Step3PrinciplesA />
    </div>
    <div class="contents" data-step="4">
      <Step4PrinciplesB />
    </div>
    <div class="contents" data-step="5">
      <Step5PrinciplesC />
    </div>
    <div class="contents" data-step="6">
      <Step6ScoreAndSignoff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
