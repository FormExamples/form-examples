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

  import Step1RequestingClinician from '#lib/components/steps/Step1RequestingClinician.svelte';
  import Step2PatientIdentification from '#lib/components/steps/Step2PatientIdentification.svelte';
  import Step3Specimen from '#lib/components/steps/Step3Specimen.svelte';
  import Step4RequestedTests from '#lib/components/steps/Step4RequestedTests.svelte';
  import Step5ClinicalContext from '#lib/components/steps/Step5ClinicalContext.svelte';
  import Step6Triage from '#lib/components/steps/Step6Triage.svelte';
  import Step7ReviewAndSubmit from '#lib/components/steps/Step7ReviewAndSubmit.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample request (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleRequests.find((s) => s.id === id)?.request;
    if (request.id !== id) {
      request.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = request.data;
    const found: { id: string; message: string }[] = [];
    if (d.clinician.clinicianName.trim() === '') {
      found.push({ id: 'clinicianName', message: 'Requesting clinician name is required.' });
    }
    if (d.patient.givenName.trim() === '' || d.patient.familyName.trim() === '') {
      found.push({ id: 'givenName', message: 'Patient given and family name are required.' });
    }
    if (d.specimen.specimenType === '') {
      found.push({ id: 'specimenType', message: 'Specimen type is required.' });
    }
    if (d.clinical.primaryIndication === '') {
      found.push({ id: 'primaryIndication', message: 'Primary indication is required.' });
    }
    if (d.clinical.clinicalDetails.trim() === '') {
      found.push({ id: 'clinicalDetails', message: 'Clinical details are required.' });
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
    goto(`/microbiology-culture-test-request/microbiology-culture-test-requests/${id}/report`);
  }

  function startOver() {
    const seed = sampleRequests.find((s) => s.id === id)?.request;
    request.reset();
    request.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New microbiology culture request' : `Microbiology culture request ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the seven sections; the four-axis vetting grade is computed on submit.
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

  <Form novalidate label="Microbiology culture test request" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1RequestingClinician />
    </div>
    <div class="contents" data-step="2">
      <Step2PatientIdentification />
    </div>
    <div class="contents" data-step="3">
      <Step3Specimen />
    </div>
    <div class="contents" data-step="4">
      <Step4RequestedTests />
    </div>
    <div class="contents" data-step="5">
      <Step5ClinicalContext />
    </div>
    <div class="contents" data-step="6">
      <Step6Triage />
    </div>
    <div class="contents" data-step="7">
      <Step7ReviewAndSubmit />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view vetting report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
