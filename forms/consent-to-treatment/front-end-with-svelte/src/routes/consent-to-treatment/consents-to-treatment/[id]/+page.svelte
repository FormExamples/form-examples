<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeConsent } from '#lib/engine/grade.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1PatientInformation from '#lib/components/steps/Step1PatientInformation.svelte';
  import Step2ProcedureDetails from '#lib/components/steps/Step2ProcedureDetails.svelte';
  import Step3RisksBenefits from '#lib/components/steps/Step3RisksBenefits.svelte';
  import Step4AlternativeTreatments from '#lib/components/steps/Step4AlternativeTreatments.svelte';
  import Step5AnesthesiaInformation from '#lib/components/steps/Step5AnesthesiaInformation.svelte';
  import Step6QuestionsUnderstanding from '#lib/components/steps/Step6QuestionsUnderstanding.svelte';
  import Step7PatientRights from '#lib/components/steps/Step7PatientRights.svelte';
  import Step8SignatureConsent from '#lib/components/steps/Step8SignatureConsent.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample record (existing id) or a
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
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.patientInformation.dob === '') {
      found.push({ id: 'dob', message: 'Date of birth is required.' });
    }
    if (d.procedureDetails.procedureName.trim() === '') {
      found.push({ id: 'procedureName', message: 'Procedure name is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeConsent(assessment.data);
    goto(`/consent-to-treatment/consents-to-treatment/${id}/report`);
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
    {isNew ? 'New consent to treatment' : `Consent to treatment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eight sections; the completeness status and flagged issues are computed on submit.
  </p>
  <FormProgress
    label="Consent sections"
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

  <Form novalidate label="Consent to treatment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PatientInformation />
    </div>
    <div class="contents" data-step="2">
      <Step2ProcedureDetails />
    </div>
    <div class="contents" data-step="3">
      <Step3RisksBenefits />
    </div>
    <div class="contents" data-step="4">
      <Step4AlternativeTreatments />
    </div>
    <div class="contents" data-step="5">
      <Step5AnesthesiaInformation />
    </div>
    <div class="contents" data-step="6">
      <Step6QuestionsUnderstanding />
    </div>
    <div class="contents" data-step="7">
      <Step7PatientRights />
    </div>
    <div class="contents" data-step="8">
      <Step8SignatureConsent />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Validate &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
