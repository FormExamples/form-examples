<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateValidity } from '#lib/engine/validity-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1PersonalInformation from '#lib/components/steps/Step1PersonalInformation.svelte';
  import Step2CapacityDeclaration from '#lib/components/steps/Step2CapacityDeclaration.svelte';
  import Step3Circumstances from '#lib/components/steps/Step3Circumstances.svelte';
  import Step4TreatmentsRefusedGeneral from '#lib/components/steps/Step4TreatmentsRefusedGeneral.svelte';
  import Step5TreatmentsRefusedLifeSustaining from '#lib/components/steps/Step5TreatmentsRefusedLifeSustaining.svelte';
  import Step6ExceptionsConditions from '#lib/components/steps/Step6ExceptionsConditions.svelte';
  import Step7OtherWishes from '#lib/components/steps/Step7OtherWishes.svelte';
  import Step8LastingPowerOfAttorney from '#lib/components/steps/Step8LastingPowerOfAttorney.svelte';
  import Step9HealthcareProfessionalReview from '#lib/components/steps/Step9HealthcareProfessionalReview.svelte';
  import Step10LegalSignatures from '#lib/components/steps/Step10LegalSignatures.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample ADRT (existing id) or a blank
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
    if (d.personalInformation.fullLegalName.trim() === '') {
      found.push({ id: 'fullLegalName', message: 'Full legal name is required.' });
    }
    if (d.personalInformation.dateOfBirth === '') {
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
    const { validityStatus, firedRules } = calculateValidity(assessment.data);
    assessment.result = {
      validityStatus,
      firedRules,
      additionalFlags: detectAdditionalFlags(assessment.data),
      timestamp: new Date().toISOString()
    };
    goto(
      `/advance-decision-to-refuse-treatment/advance-decisions-to-refuse-treatment/${id}/report`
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
    {isNew
      ? 'New advance decision to refuse treatment'
      : `Advance decision to refuse treatment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the legal validity status and flagged issues are computed on submit.
  </p>
  <FormProgress
    label="ADRT sections"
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

  <Form novalidate label="Advance decision to refuse treatment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PersonalInformation />
    </div>
    <div class="contents" data-step="2">
      <Step2CapacityDeclaration />
    </div>
    <div class="contents" data-step="3">
      <Step3Circumstances />
    </div>
    <div class="contents" data-step="4">
      <Step4TreatmentsRefusedGeneral />
    </div>
    <div class="contents" data-step="5">
      <Step5TreatmentsRefusedLifeSustaining />
    </div>
    <div class="contents" data-step="6">
      <Step6ExceptionsConditions />
    </div>
    <div class="contents" data-step="7">
      <Step7OtherWishes />
    </div>
    <div class="contents" data-step="8">
      <Step8LastingPowerOfAttorney />
    </div>
    <div class="contents" data-step="9">
      <Step9HealthcareProfessionalReview />
    </div>
    <div class="contents" data-step="10">
      <Step10LegalSignatures />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Check validity &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
