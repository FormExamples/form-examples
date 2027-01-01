<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { validateB1 } from '#lib/engine/b1-validator.js';
  import { detectFlaggedIssues } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';

  import Step1PersonalDetails from '#lib/components/steps/Step1PersonalDetails.svelte';
  import Step2HealthcareProfessionals from '#lib/components/steps/Step2HealthcareProfessionals.svelte';
  import Step3ConditionHistory from '#lib/components/steps/Step3ConditionHistory.svelte';
  import Step4TreatmentProvider from '#lib/components/steps/Step4TreatmentProvider.svelte';
  import Step5Blackouts from '#lib/components/steps/Step5Blackouts.svelte';
  import Step6Seizures from '#lib/components/steps/Step6Seizures.svelte';
  import Step7Medication from '#lib/components/steps/Step7Medication.svelte';
  import Step8VpShunt from '#lib/components/steps/Step8VpShunt.svelte';
  import Step9DailyLiving from '#lib/components/steps/Step9DailyLiving.svelte';
  import Step10DoubleVision from '#lib/components/steps/Step10DoubleVision.svelte';
  import Step11Eyesight from '#lib/components/steps/Step11Eyesight.svelte';
  import Step12VehicleAdaptations from '#lib/components/steps/Step12VehicleAdaptations.svelte';
  import Step13Authorisation from '#lib/components/steps/Step13Authorisation.svelte';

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
    }
  });

  function validate(): boolean {
    const d = assessment.data;
    const found: { id: string; message: string }[] = [];
    if (d.personalDetails.fullName.trim() === '') {
      found.push({ id: 'fullName', message: 'Applicant full name is required.' });
    }
    if (d.personalDetails.dateOfBirth === '') {
      found.push({ id: 'dob', message: 'Date of birth is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.validation = validateB1(assessment.data);
    assessment.flags = detectFlaggedIssues(assessment.data);
    goto(
      `/united-kingdom-driver-and-vehicle-licensing-agency-b1-form/united-kingdom-driver-and-vehicle-licensing-agency-b1-forms/${id}/report`
    );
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
    {isNew ? 'New DVLA B1 form' : `DVLA B1 form ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the thirteen sections; the completeness check and flagged issues are computed on
    submit. Conditional questions appear only when they apply to your answers.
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

  {#if errors.length > 0}
    <ErrorSummary title="Please fix the following before submitting" class="mb-6">
      <ul>
        {#each errors as e (e.id)}
          <li><a href={`#${e.id}`}>{e.message}</a></li>
        {/each}
      </ul>
    </ErrorSummary>
  {/if}

  <Alert type="info" class="mb-6">
    <p>
      This single-page form collects the medical information the DVLA requires to assess fitness to
      drive following a neurological condition. When you have completed the form, submit it to see a
      completeness summary and a list of flagged issues.
    </p>
  </Alert>

  <RestoreBanner show={assessment.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="DVLA B1 form" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PersonalDetails />
    </div>
    <div class="contents" data-step="2">
      <Step2HealthcareProfessionals />
    </div>
    <div class="contents" data-step="3">
      <Step3ConditionHistory />
    </div>
    <div class="contents" data-step="4">
      <Step4TreatmentProvider />
    </div>
    <div class="contents" data-step="5">
      <Step5Blackouts />
    </div>
    <div class="contents" data-step="6">
      <Step6Seizures />
    </div>
    <div class="contents" data-step="7">
      <Step7Medication />
    </div>
    <div class="contents" data-step="8">
      <Step8VpShunt />
    </div>
    <div class="contents" data-step="9">
      <Step9DailyLiving />
    </div>
    <div class="contents" data-step="10">
      <Step10DoubleVision />
    </div>
    <div class="contents" data-step="11">
      <Step11Eyesight />
    </div>
    <div class="contents" data-step="12">
      <Step12VehicleAdaptations />
    </div>
    <div class="contents" data-step="13">
      <Step13Authorisation />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Check &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
