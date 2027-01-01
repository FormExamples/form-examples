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

  import Step1Clinician from '#lib/components/steps/Step1Clinician.svelte';
  import Step2PatientIdentification from '#lib/components/steps/Step2PatientIdentification.svelte';
  import Step3RequestedTest from '#lib/components/steps/Step3RequestedTest.svelte';
  import Step4ClinicalIndication from '#lib/components/steps/Step4ClinicalIndication.svelte';
  import Step5BloodGroupHistory from '#lib/components/steps/Step5BloodGroupHistory.svelte';
  import Step6SampleSafety from '#lib/components/steps/Step6SampleSafety.svelte';
  import Step7TriageSubmit from '#lib/components/steps/Step7TriageSubmit.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample request (existing id) or a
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
    if (d.clinician.clinicianName.trim() === '') {
      found.push({
        id: 'clinician-clinicianName',
        message: 'Requesting clinician name is required.'
      });
    }
    if (d.patient.givenName.trim() === '') {
      found.push({ id: 'patient-givenName', message: 'Patient given name is required.' });
    }
    if (d.patient.familyName.trim() === '') {
      found.push({ id: 'patient-familyName', message: 'Patient family name is required.' });
    }
    if (d.request.requestType === '') {
      found.push({ id: 'request-requestType', message: 'Request type is required.' });
    }
    if (d.request.component === '') {
      found.push({ id: 'request-component', message: 'Blood component is required.' });
    }
    if (d.indication.primaryIndication === '') {
      found.push({
        id: 'indication-primaryIndication',
        message: 'Primary indication is required.'
      });
    }
    if (d.indication.clinicalDetails.trim() === '') {
      found.push({ id: 'indication-clinicalDetails', message: 'Clinical details are required.' });
    }
    if (d.triage.urgency === '') {
      found.push({ id: 'triage-urgency', message: 'Requested urgency is required.' });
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
    goto(`/blood-cross-match-test-request/blood-cross-match-test-requests/${id}/report`);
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
    {isNew ? 'New blood cross-match request' : `Blood cross-match request ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the seven sections; the four-axis grade, recommendation, and safety flags are computed
    on submit.
  </p>
  <FormProgress
    label="Request sections"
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

  <Form novalidate label="Blood cross-match test request" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Clinician />
    </div>
    <div class="contents" data-step="2">
      <Step2PatientIdentification />
    </div>
    <div class="contents" data-step="3">
      <Step3RequestedTest />
    </div>
    <div class="contents" data-step="4">
      <Step4ClinicalIndication />
    </div>
    <div class="contents" data-step="5">
      <Step5BloodGroupHistory />
    </div>
    <div class="contents" data-step="6">
      <Step6SampleSafety />
    </div>
    <div class="contents" data-step="7">
      <Step7TriageSubmit />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
