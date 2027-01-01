<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculatePriorityLevel } from '#lib/engine/prescription-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import Step1PatientInformation from '#lib/components/steps/Step1PatientInformation.svelte';
  import Step2ClinicianInformation from '#lib/components/steps/Step2ClinicianInformation.svelte';
  import Step3PrescriptionDetails from '#lib/components/steps/Step3PrescriptionDetails.svelte';
  import Step4SubstitutionOptions from '#lib/components/steps/Step4SubstitutionOptions.svelte';
  import Step5RequestType from '#lib/components/steps/Step5RequestType.svelte';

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
    if (d.patientInformation.familyName.trim() === '') {
      found.push({ id: 'patientFamilyName', message: 'Patient family name is required.' });
    }
    if (d.clinicianInformation.familyName.trim() === '') {
      found.push({ id: 'clinicianFamilyName', message: 'Clinician family name is required.' });
    }
    if (d.prescriptionDetails.medicationName.trim() === '') {
      found.push({ id: 'medicationName', message: 'Medication name is required.' });
    }
    if (d.prescriptionDetails.dosage.trim() === '') {
      found.push({ id: 'dosage', message: 'Dosage is required.' });
    }
    if (d.prescriptionDetails.requestDate === '') {
      found.push({ id: 'requestDate', message: 'Request date is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const { priorityLevel, firedRules } = calculatePriorityLevel(assessment.data);
    const additionalFlags = detectAdditionalFlags(assessment.data);
    assessment.result = {
      priorityLevel,
      firedRules,
      additionalFlags,
      timestamp: new Date().toISOString()
    };
    goto(`/prescription-request/prescription-requests/${id}/report`);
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
    {isNew ? 'New prescription request' : `Prescription request ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the five sections; the priority classification is computed on submit.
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

  <Form novalidate label="Prescription request" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PatientInformation />
    </div>
    <div class="contents" data-step="2">
      <Step2ClinicianInformation />
    </div>
    <div class="contents" data-step="3">
      <Step3PrescriptionDetails />
    </div>
    <div class="contents" data-step="4">
      <Step4SubstitutionOptions />
    </div>
    <div class="contents" data-step="5">
      <Step5RequestType />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Classify &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
