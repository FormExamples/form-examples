<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { request } from '#lib/stores/request.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleRequests } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Clinician from '#lib/components/steps/Step1Clinician.svelte';
  import Step2Patient from '#lib/components/steps/Step2Patient.svelte';
  import Step3Examination from '#lib/components/steps/Step3Examination.svelte';
  import Step4RadiationSafety from '#lib/components/steps/Step4RadiationSafety.svelte';
  import Step5Justification from '#lib/components/steps/Step5Justification.svelte';
  import Step6Triage from '#lib/components/steps/Step6Triage.svelte';
  import Step7Review from '#lib/components/steps/Step7Review.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample request (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleRequests.find((s) => s.id === id)?.data;
    if (request.id !== id) {
      request.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = request.data;
    const found: { id: string; message: string }[] = [];
    if (d.patient.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.clinician.clinicianName.trim() === '') {
      found.push({ id: 'clinicianName', message: 'Requesting clinician name is required.' });
    }
    if (d.request.scanType === '') {
      found.push({ id: 'scanType', message: 'Requested scan type is required.' });
    }
    if (d.request.primaryIndication === '') {
      found.push({ id: 'primaryIndication', message: 'Primary indication is required.' });
    }
    if (d.request.clinicalQuestion.trim() === '') {
      found.push({ id: 'clinicalQuestion', message: 'A specific clinical question is required.' });
    }
    if (d.safety.pregnancyStatus === '') {
      found.push({ id: 'pregnancyStatus', message: 'Pregnancy status is required.' });
    }
    if (d.justification.irMeRJustification.trim() === '') {
      found.push({
        id: 'irMeRJustification',
        message: 'The IR(ME)R justification statement is required.'
      });
    }
    if (d.triage.urgency === '') {
      found.push({ id: 'urgency', message: 'Requested urgency is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    request.result = calculateGrade(request.data);
    goto(`/nuclear-medicine-test-request/nuclear-medicine-test-requests/${id}/report`);
  }

  function startOver() {
    const seed = sampleRequests.find((s) => s.id === id)?.data;
    request.reset();
    request.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New nuclear medicine request' : `Nuclear medicine request ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the seven sections; the four-axis vetting grade and safety flags are computed on
    submit.
  </p>
  <FormProgress
    label="Request sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={request.data}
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

  <RestoreBanner show={request.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="Nuclear medicine test request" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Clinician />
    </div>
    <div class="contents" data-step="2">
      <Step2Patient />
    </div>
    <div class="contents" data-step="3">
      <Step3Examination />
    </div>
    <div class="contents" data-step="4">
      <Step4RadiationSafety />
    </div>
    <div class="contents" data-step="5">
      <Step5Justification />
    </div>
    <div class="contents" data-step="6">
      <Step6Triage />
    </div>
    <div class="contents" data-step="7">
      <Step7Review />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
