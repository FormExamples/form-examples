<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Context from '#lib/components/steps/Step1Context.svelte';
  import Step2Identification from '#lib/components/steps/Step2Identification.svelte';
  import Step3Orders from '#lib/components/steps/Step3Orders.svelte';
  import Step4Signatures from '#lib/components/steps/Step4Signatures.svelte';
  import Step5Notes from '#lib/components/steps/Step5Notes.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  $effect(() => {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    if (assessment.id !== id) {
      assessment.loadForId(id, seed);
      errors = [];
    } else {
      assessment.result = null;
    }
  });

  function validate(): boolean {
    const d = assessment.data;
    const found: { id: string; message: string }[] = [];
    if (String(d.context.clinicianName ?? '').trim() === '') {
      found.push({ id: 'context-clinicianName', message: 'Clinician name is required.' });
    }
    if (String(d.context.clinicianRole ?? '').trim() === '') {
      found.push({ id: 'context-clinicianRole', message: 'Clinician role is required.' });
    }
    if (String(d.context.careSetting ?? '').trim() === '') {
      found.push({ id: 'context-careSetting', message: 'Care setting is required.' });
    }
    if (String(d.identification.patientIdentifier ?? '').trim() === '') {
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
    assessment.result = calculateGrade(assessment.data);
    goto(`/united-states-polst-portable-medical-orders/us-polst-orders/${id}/report`);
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
    {isNew ? 'New US POLST assessment' : `US POLST assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    National POLST form for serious illness: Section A (CPR), Section B (Medical Interventions),
    Section C (Artificial Nutrition), consistency check, and statutory signatures.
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

  <Form novalidate label="United States POLST — Portable Medical Orders" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Context />
    </div>
    <div class="contents" data-step="2">
      <Step2Identification />
    </div>
    <div class="contents" data-step="3">
      <Step3Orders />
    </div>
    <div class="contents" data-step="4">
      <Step4Signatures />
    </div>
    <div class="contents" data-step="5">
      <Step5Notes />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
