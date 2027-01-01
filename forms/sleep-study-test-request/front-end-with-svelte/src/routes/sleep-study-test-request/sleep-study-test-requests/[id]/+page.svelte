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
  import Step3RequestedStudy from '#lib/components/steps/Step3RequestedStudy.svelte';
  import Step4SleepScores from '#lib/components/steps/Step4SleepScores.svelte';
  import Step5SymptomsAndRisk from '#lib/components/steps/Step5SymptomsAndRisk.svelte';
  import Step6TriageAndSubmit from '#lib/components/steps/Step6TriageAndSubmit.svelte';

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
    if (d.patient.givenName.trim() === '') {
      found.push({ id: 'givenName', message: 'Patient given name is required.' });
    }
    if (d.patient.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.request.studyType === '') {
      found.push({ id: 'studyType', message: 'Requested study type is required.' });
    }
    if (d.request.primaryIndication === '') {
      found.push({ id: 'primaryIndication', message: 'Primary indication is required.' });
    }
    if (d.request.clinicalQuestion.trim() === '') {
      found.push({ id: 'clinicalQuestion', message: 'Specific clinical question is required.' });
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
    goto(`/sleep-study-test-request/sleep-study-test-requests/${id}/report`);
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
    {isNew ? 'New sleep-study request' : `Sleep-study request ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the six sections; the four-axis vetting grade is computed on submit.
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

  <Form novalidate label="Sleep study request" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1RequestingClinician />
    </div>
    <div class="contents" data-step="2">
      <Step2PatientIdentification />
    </div>
    <div class="contents" data-step="3">
      <Step3RequestedStudy />
    </div>
    <div class="contents" data-step="4">
      <Step4SleepScores />
    </div>
    <div class="contents" data-step="5">
      <Step5SymptomsAndRisk />
    </div>
    <div class="contents" data-step="6">
      <Step6TriageAndSubmit />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view vetting report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
