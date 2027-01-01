<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeDischarge } from '#lib/engine/discharge-validator.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1PatientDetails from '#lib/components/steps/Step1PatientDetails.svelte';
  import Step2AdmissionSummary from '#lib/components/steps/Step2AdmissionSummary.svelte';
  import Step3Diagnoses from '#lib/components/steps/Step3Diagnoses.svelte';
  import Step4ProceduresPerformed from '#lib/components/steps/Step4ProceduresPerformed.svelte';
  import Step5DischargeMedications from '#lib/components/steps/Step5DischargeMedications.svelte';
  import Step6FollowupArrangements from '#lib/components/steps/Step6FollowupArrangements.svelte';
  import Step7CommunityCareInstructions from '#lib/components/steps/Step7CommunityCareInstructions.svelte';
  import Step8WarningSigns from '#lib/components/steps/Step8WarningSigns.svelte';
  import Step9ClinicianSignoff from '#lib/components/steps/Step9ClinicianSignoff.svelte';
  import Step10PatientAcknowledgement from '#lib/components/steps/Step10PatientAcknowledgement.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample summary (existing id) or a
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
    if (d.patientDetails.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.patientDetails.dateOfBirth === '') {
      found.push({ id: 'dob', message: 'Date of birth is required.' });
    }
    if (d.clinicianSignoff.clinicianName.trim() === '') {
      found.push({ id: 'clinicianName', message: 'Signing clinician name is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeDischarge(assessment.data);
    goto(`/hospital-discharge/hospital-discharges/${id}/report`);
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
    {isNew ? 'New hospital discharge summary' : `Hospital discharge ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the NICE NG27 completeness level and safety flags are computed on
    submit.
  </p>
  <FormProgress
    label="Discharge sections"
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

  <Form novalidate label="Hospital discharge summary" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PatientDetails />
    </div>
    <div class="contents" data-step="2">
      <Step2AdmissionSummary />
    </div>
    <div class="contents" data-step="3">
      <Step3Diagnoses />
    </div>
    <div class="contents" data-step="4">
      <Step4ProceduresPerformed />
    </div>
    <div class="contents" data-step="5">
      <Step5DischargeMedications />
    </div>
    <div class="contents" data-step="6">
      <Step6FollowupArrangements />
    </div>
    <div class="contents" data-step="7">
      <Step7CommunityCareInstructions />
    </div>
    <div class="contents" data-step="8">
      <Step8WarningSigns />
    </div>
    <div class="contents" data-step="9">
      <Step9ClinicianSignoff />
    </div>
    <div class="contents" data-step="10">
      <Step10PatientAcknowledgement />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Check completeness &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
