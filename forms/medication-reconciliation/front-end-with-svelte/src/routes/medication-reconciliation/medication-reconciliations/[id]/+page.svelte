<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeReconciliation } from '#lib/engine/medication-reconciliation-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleReconciliations } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Encounter from '#lib/components/steps/Step1Encounter.svelte';
  import Step2Identification from '#lib/components/steps/Step2Identification.svelte';
  import Step3InformationSources from '#lib/components/steps/Step3InformationSources.svelte';
  import Step4Allergies from '#lib/components/steps/Step4Allergies.svelte';
  import Step5MedicationLineItems from '#lib/components/steps/Step5MedicationLineItems.svelte';
  import Step6Reconciliation from '#lib/components/steps/Step6Reconciliation.svelte';
  import Step7Summary from '#lib/components/steps/Step7Summary.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample reconciliation (existing id)
  // or a blank draft (new).
  $effect(() => {
    const seed = sampleReconciliations.find((s) => s.id === id)?.data;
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
    if (d.encounter.reconciliationType === '') {
      found.push({
        id: 'encounter-reconciliationType',
        message: 'Reconciliation type is required.'
      });
    }
    if (d.encounter.careSetting === '') {
      found.push({ id: 'encounter-careSetting', message: 'Care setting is required.' });
    }
    if (d.encounter.clinicianName.trim() === '') {
      found.push({
        id: 'encounter-clinicianName',
        message: 'Reconciling clinician name is required.'
      });
    }
    if (d.identification.patientIdentifier.trim() === '') {
      found.push({
        id: 'identification-patientIdentifier',
        message: 'Patient identifier is required.'
      });
    }
    if (d.allergyReview.allergyStatus === '') {
      found.push({ id: 'allergyReview-allergyStatus', message: 'Allergy status is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeReconciliation(assessment.data);
    goto(`/medication-reconciliation/medication-reconciliations/${id}/report`);
  }

  function startOver() {
    const seed = sampleReconciliations.find((s) => s.id === id)?.data;
    assessment.reset();
    assessment.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New medication reconciliation' : `Medication reconciliation ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the seven sections; the reconciliation status, counts, and safety flags are computed on
    submit.
  </p>
  <FormProgress
    label="Reconciliation sections"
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

  <Form novalidate label="Medication reconciliation" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Encounter />
    </div>
    <div class="contents" data-step="2">
      <Step2Identification />
    </div>
    <div class="contents" data-step="3">
      <Step3InformationSources />
    </div>
    <div class="contents" data-step="4">
      <Step4Allergies />
    </div>
    <div class="contents" data-step="5">
      <Step5MedicationLineItems />
    </div>
    <div class="contents" data-step="6">
      <Step6Reconciliation />
    </div>
    <div class="contents" data-step="7">
      <Step7Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Reconcile &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
