<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { validateV1 } from '#lib/engine/v1-validator.js';
  import { detectFlaggedIssues } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import Button from '#lib/components/ui/Button.svelte';
  import ErrorSummary from '#lib/components/ui/ErrorSummary.svelte';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';

  import Step1PersonalDetails from '#lib/components/steps/Step1PersonalDetails.svelte';
  import Step2HealthcareProfessionals from '#lib/components/steps/Step2HealthcareProfessionals.svelte';
  import Step3EyesightStandards from '#lib/components/steps/Step3EyesightStandards.svelte';
  import Step4VisionInBothEyes from '#lib/components/steps/Step4VisionInBothEyes.svelte';
  import Step5FieldOfVision from '#lib/components/steps/Step5FieldOfVision.svelte';
  import Step6Glaucoma from '#lib/components/steps/Step6Glaucoma.svelte';
  import Step7RetinitisPigmentosa from '#lib/components/steps/Step7RetinitisPigmentosa.svelte';
  import Step8LaserTreatment from '#lib/components/steps/Step8LaserTreatment.svelte';
  import Step9Blepharospasm from '#lib/components/steps/Step9Blepharospasm.svelte';
  import Step10NightBlindness from '#lib/components/steps/Step10NightBlindness.svelte';
  import Step11DoubleVision from '#lib/components/steps/Step11DoubleVision.svelte';
  import Step12OtherVisionConditions from '#lib/components/steps/Step12OtherVisionConditions.svelte';
  import Step13RecentContact from '#lib/components/steps/Step13RecentContact.svelte';
  import Step14Authorisation from '#lib/components/steps/Step14Authorisation.svelte';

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
    assessment.validation = validateV1(assessment.data);
    assessment.flags = detectFlaggedIssues(assessment.data);
    goto(
      `/united-kingdom-driver-and-vehicle-licensing-agency-v1-form/united-kingdom-driver-and-vehicle-licensing-agency-v1-forms/${id}/report`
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
    {isNew ? 'New DVLA V1 form' : `DVLA V1 form ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the fourteen sections; the completeness check and flagged issues are computed on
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
      This single-page form collects the vision self-declaration the DVLA requires to assess fitness
      to drive. When you have completed the form, submit it to see a completeness summary and a list
      of flagged issues.
    </p>
  </Alert>

  <RestoreBanner show={assessment.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="DVLA V1 form" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PersonalDetails />
    </div>
    <div class="contents" data-step="2">
      <Step2HealthcareProfessionals />
    </div>
    <div class="contents" data-step="3">
      <Step3EyesightStandards />
    </div>
    <div class="contents" data-step="4">
      <Step4VisionInBothEyes />
    </div>
    <div class="contents" data-step="5">
      <Step5FieldOfVision />
    </div>
    <div class="contents" data-step="6">
      <Step6Glaucoma />
    </div>
    <div class="contents" data-step="7">
      <Step7RetinitisPigmentosa />
    </div>
    <div class="contents" data-step="8">
      <Step8LaserTreatment />
    </div>
    <div class="contents" data-step="9">
      <Step9Blepharospasm />
    </div>
    <div class="contents" data-step="10">
      <Step10NightBlindness />
    </div>
    <div class="contents" data-step="11">
      <Step11DoubleVision />
    </div>
    <div class="contents" data-step="12">
      <Step12OtherVisionConditions />
    </div>
    <div class="contents" data-step="13">
      <Step13RecentContact />
    </div>
    <div class="contents" data-step="14">
      <Step14Authorisation />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Check &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
