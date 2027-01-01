<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { resultStore } from '#lib/stores/result.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleReports } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1ResponseIdentification from '#lib/components/steps/Step1ResponseIdentification.svelte';
  import Step2PatientIdentification from '#lib/components/steps/Step2PatientIdentification.svelte';
  import Step3ClinicalAssessment from '#lib/components/steps/Step3ClinicalAssessment.svelte';
  import Step4StructuredFindings from '#lib/components/steps/Step4StructuredFindings.svelte';
  import Step5DiagnosisMeasurement from '#lib/components/steps/Step5DiagnosisMeasurement.svelte';
  import Step6ManagementFollowUp from '#lib/components/steps/Step6ManagementFollowUp.svelte';
  import Step7SignOff from '#lib/components/steps/Step7SignOff.svelte';

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Load the draft for this id whenever the route param changes. For a known
  // sample row, seed a blank draft with the row's patient/consultation fields.
  $effect(() => {
    const current = id;
    if (resultStore.id !== current) {
      const sample = sampleReports.find((r) => r.id === current);
      // A sample row shows the name as one text: the given name, then the family name.
      const [givenName = '', ...rest] = (sample?.patientName ?? '').split(' ');
      resultStore.loadForId(
        current,
        sample
          ? {
              patientGivenName: givenName,
              patientFamilyName: rest.join(' '),
              consultationType: sample.consultationType,
              responseStatus: sample.responseStatus,
              respondedDate: sample.respondedDate
            }
          : undefined
      );
    }
  });

  let errors = $state<{ id: string; message: string }[]>([]);

  function validate(): boolean {
    const d = resultStore.data;
    const found: { id: string; message: string }[] = [];
    if (typeof d.respondingClinician !== 'string' || !d.respondingClinician.trim()) {
      found.push({ id: 'respondingClinician', message: 'Responding clinician is required.' });
    }
    if (!d.responseStatus) {
      found.push({ id: 'responseStatus', message: 'Response status is required.' });
    }
    if (typeof d.patientFamilyName !== 'string' || !d.patientFamilyName.trim()) {
      found.push({ id: 'patientFamilyName', message: 'Patient family name is required.' });
    }
    if (typeof d.clinicalSummary !== 'string' || !d.clinicalSummary.trim()) {
      found.push({ id: 'clinicalSummary', message: 'Clinical summary is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    resultStore.result = calculateGrade(resultStore.data);
    goto(`/cardiology-response/cardiology-responses/${id}/report`);
  }

  function startOver() {
    resultStore.reset();
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New cardiology response' : `Cardiology response ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the seven sections; the four-axis interpretation grade is computed on submit.
  </p>
  <FormProgress
    label="Response sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={resultStore.data}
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

  <RestoreBanner show={resultStore.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="Cardiology response" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1ResponseIdentification />
    </div>
    <div class="contents" data-step="2">
      <Step2PatientIdentification />
    </div>
    <div class="contents" data-step="3">
      <Step3ClinicalAssessment />
    </div>
    <div class="contents" data-step="4">
      <Step4StructuredFindings />
    </div>
    <div class="contents" data-step="5">
      <Step5DiagnosisMeasurement />
    </div>
    <div class="contents" data-step="6">
      <Step6ManagementFollowUp />
    </div>
    <div class="contents" data-step="7">
      <Step7SignOff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view response</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
