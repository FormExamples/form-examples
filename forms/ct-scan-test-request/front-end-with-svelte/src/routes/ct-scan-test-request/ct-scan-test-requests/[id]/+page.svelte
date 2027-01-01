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
  import Step3RequestedExamination from '#lib/components/steps/Step3RequestedExamination.svelte';
  import Step4ClinicalContext from '#lib/components/steps/Step4ClinicalContext.svelte';
  import Step5ContrastAndRenalSafety from '#lib/components/steps/Step5ContrastAndRenalSafety.svelte';
  import Step6RadiationSafety from '#lib/components/steps/Step6RadiationSafety.svelte';
  import Step7TriageAndSetting from '#lib/components/steps/Step7TriageAndSetting.svelte';
  import Step8ReviewAndSubmit from '#lib/components/steps/Step8ReviewAndSubmit.svelte';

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
      found.push({ id: 'clinicianName', message: 'Clinician name is required.' });
    }
    if (d.patient.givenName.trim() === '') {
      found.push({ id: 'givenName', message: 'Patient given name is required.' });
    }
    if (d.patient.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.patient.nhsNumber.trim() === '') {
      found.push({ id: 'nhsNumber', message: 'NHS number is required.' });
    }
    if (d.request.bodyRegion === '') {
      found.push({ id: 'bodyRegion', message: 'Requested body region is required.' });
    }
    if (d.request.primaryIndication === '') {
      found.push({ id: 'primaryIndication', message: 'Primary indication is required.' });
    }
    if (d.request.clinicalQuestion.trim() === '') {
      found.push({ id: 'clinicalQuestion', message: 'Specific clinical question is required.' });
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
    goto(`/ct-scan-test-request/ct-scan-test-requests/${id}/report`);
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
    {isNew ? 'New CT scan request' : `CT scan request ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eight sections; the four-axis vetting grade is computed on submit.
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

  <Form novalidate label="CT scan test request" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1RequestingClinician />
    </div>
    <div class="contents" data-step="2">
      <Step2PatientIdentification />
    </div>
    <div class="contents" data-step="3">
      <Step3RequestedExamination />
    </div>
    <div class="contents" data-step="4">
      <Step4ClinicalContext />
    </div>
    <div class="contents" data-step="5">
      <Step5ContrastAndRenalSafety />
    </div>
    <div class="contents" data-step="6">
      <Step6RadiationSafety />
    </div>
    <div class="contents" data-step="7">
      <Step7TriageAndSetting />
    </div>
    <div class="contents" data-step="8">
      <Step8ReviewAndSubmit />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view vetting report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
