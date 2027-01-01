<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { validateM1 } from '#lib/engine/m1-validator.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';

  import Step1PersonalDetails from '#lib/components/steps/Step1PersonalDetails.svelte';
  import Step2HealthcareProfessionals from '#lib/components/steps/Step2HealthcareProfessionals.svelte';
  import Step3DiagnosisConfirmation from '#lib/components/steps/Step3DiagnosisConfirmation.svelte';
  import Step4MentalHealthConditions from '#lib/components/steps/Step4MentalHealthConditions.svelte';
  import Step5RecentContact from '#lib/components/steps/Step5RecentContact.svelte';
  import Step6Authorisation from '#lib/components/steps/Step6Authorisation.svelte';

  const plural = 'united-kingdom-driver-and-vehicle-licensing-agency-m1-forms';
  const title = 'DVLA M1 — Confidential Medical Information';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample form (existing id) or a blank
  // draft (new).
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
    if (d.personalDetails.fullName.trim() === '') {
      found.push({ id: 'fullName', message: 'Full name is required.' });
    }
    if (d.personalDetails.dateOfBirth === '') {
      found.push({ id: 'dob', message: 'Date of birth is required.' });
    }
    if (d.personalDetails.postcode.trim() === '') {
      found.push({ id: 'postcode', message: 'Postcode is required.' });
    }
    if (d.diagnosisConfirmation.hasMentalHealthDiagnosis === '') {
      found.push({
        id: 'hasMentalHealthDiagnosis',
        message: 'Question 1 (mental health diagnosis) must be answered.'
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
    assessment.result = validateM1(assessment.data);
    goto(`/united-kingdom-driver-and-vehicle-licensing-agency-m1-form/${plural}/${id}/report`);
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
    {isNew ? 'New DVLA M1 form' : `DVLA M1 form ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the six sections; completeness, consistency, and clinical flags are computed on submit.
  </p>
  <FormProgress
    label="Form sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={assessment.data}
  />

  <Alert type="info" class="mb-6 no-print">
    <p>
      This single-page form captures the information needed by the Drivers Medical Group at DVLA
      Swansea to assess your fitness to drive in relation to a mental health condition. Your
      responses are confidential and used only by the DVLA medical assessor and your healthcare
      professional.
    </p>
  </Alert>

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

  <Form novalidate label={title} onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PersonalDetails />
    </div>
    <div class="contents" data-step="2">
      <Step2HealthcareProfessionals />
    </div>
    <div class="contents" data-step="3">
      <Step3DiagnosisConfirmation />
    </div>
    <div class="contents" data-step="4">
      <Step4MentalHealthConditions />
    </div>
    <div class="contents" data-step="5">
      <Step5RecentContact />
    </div>
    <div class="contents" data-step="6">
      <Step6Authorisation />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Submit &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
