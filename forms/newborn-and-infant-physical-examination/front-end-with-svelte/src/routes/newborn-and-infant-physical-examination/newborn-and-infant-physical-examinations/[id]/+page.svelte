<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateNipeGrade } from '#lib/engine/nipe-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Context from '#lib/components/steps/Step1Context.svelte';
  import Step2Identification from '#lib/components/steps/Step2Identification.svelte';
  import Step3RiskFactors from '#lib/components/steps/Step3RiskFactors.svelte';
  import Step4Eyes from '#lib/components/steps/Step4Eyes.svelte';
  import Step5Heart from '#lib/components/steps/Step5Heart.svelte';
  import Step6Hips from '#lib/components/steps/Step6Hips.svelte';
  import Step7Testes from '#lib/components/steps/Step7Testes.svelte';
  import Step8Systematic from '#lib/components/steps/Step8Systematic.svelte';
  import Step9Summary from '#lib/components/steps/Step9Summary.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample examination (existing id) or a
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
    if (d.context.practitionerName.trim() === '') {
      found.push({
        id: 'context-practitionerName',
        message: 'Examining practitioner name is required.'
      });
    }
    if (d.context.examinationContext === '') {
      found.push({ id: 'context-examinationContext', message: 'Examination context is required.' });
    }
    if (d.identification.babyIdentifier.trim() === '') {
      found.push({
        id: 'identification-babyIdentifier',
        message: 'NHS number or local identifier is required.'
      });
    }
    if (d.identification.sex === '') {
      found.push({ id: 'identification-sex', message: 'Sex is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateNipeGrade(assessment.data);
    goto(
      `/newborn-and-infant-physical-examination/newborn-and-infant-physical-examinations/${id}/report`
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
    {isNew ? 'New NIPE examination' : `NIPE examination ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; the screening outcome is computed on submit. This is a
    classification form — there is no numeric score.
  </p>
  <FormProgress
    label="Examination sections"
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

  <Form novalidate label="NIPE examination" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Context />
    </div>
    <div class="contents" data-step="2">
      <Step2Identification />
    </div>
    <div class="contents" data-step="3">
      <Step3RiskFactors />
    </div>
    <div class="contents" data-step="4">
      <Step4Eyes />
    </div>
    <div class="contents" data-step="5">
      <Step5Heart />
    </div>
    <div class="contents" data-step="6">
      <Step6Hips />
    </div>
    <div class="contents" data-step="7">
      <Step7Testes />
    </div>
    <div class="contents" data-step="8">
      <Step8Systematic />
    </div>
    <div class="contents" data-step="9">
      <Step9Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Classify &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
