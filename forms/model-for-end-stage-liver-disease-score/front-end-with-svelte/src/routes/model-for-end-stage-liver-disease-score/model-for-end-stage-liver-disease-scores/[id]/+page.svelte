<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateMeld } from '#lib/engine/meld-grader.js';
  import { getVisibleSteps, isStepVisible } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Context from '#lib/components/steps/Step1Context.svelte';
  import Step2Identification from '#lib/components/steps/Step2Identification.svelte';
  import Step3Bilirubin from '#lib/components/steps/Step3Bilirubin.svelte';
  import Step4Inr from '#lib/components/steps/Step4Inr.svelte';
  import Step5Renal from '#lib/components/steps/Step5Renal.svelte';
  import Step6Sodium from '#lib/components/steps/Step6Sodium.svelte';
  import Step7Albumin from '#lib/components/steps/Step7Albumin.svelte';
  import Step8Summary from '#lib/components/steps/Step8Summary.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Steps visible for the chosen instrument (sodium/albumin are conditional).
  const visibleSteps = $derived(getVisibleSteps(assessment.data));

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
    if (d.context.clinicianName.trim() === '') {
      found.push({ id: 'context-clinicianName', message: 'Assessing clinician name is required.' });
    }
    if (d.context.careSetting === '') {
      found.push({ id: 'context-careSetting', message: 'Care setting is required.' });
    }
    if (d.context.meldVariant === '') {
      found.push({ id: 'context-meldVariant', message: 'A MELD instrument is required.' });
    }
    if (d.identification.patientIdentifier.trim() === '') {
      found.push({
        id: 'identification-patientIdentifier',
        message: 'Patient identifier is required.'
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
    assessment.result = calculateMeld(assessment.data);
    goto(
      `/model-for-end-stage-liver-disease-score/model-for-end-stage-liver-disease-scores/${id}/report`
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
    {isNew ? 'New MELD score calculation' : `MELD score ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the sections; the MELD score and mortality band are computed on submit. Sodium and
    albumin sections appear when the chosen instrument needs them.
  </p>
  <FormProgress
    label="Assessment sections"
    steps={visibleSteps.map((step) => ({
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

  <Form novalidate label="MELD score calculation" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Context />
    </div>
    <div class="contents" data-step="2">
      <Step2Identification />
    </div>
    <div class="contents" data-step="3">
      <Step3Bilirubin />
    </div>
    <div class="contents" data-step="4">
      <Step4Inr />
    </div>
    <div class="contents" data-step="5">
      <Step5Renal />
    </div>
    {#if isStepVisible(6, assessment.data)}
      <div class="contents" data-step="6">
        <Step6Sodium />
      </div>
    {/if}
    {#if isStepVisible(7, assessment.data)}
      <div class="contents" data-step="7">
        <Step7Albumin />
      </div>
    {/if}
    <div class="contents" data-step="8">
      <Step8Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute result &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
