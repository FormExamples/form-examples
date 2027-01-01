<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateGrade } from '#lib/engine/anaesthetic-record-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1CaseIdentification from '#lib/components/steps/Step1CaseIdentification.svelte';
  import Step2PreInductionChecks from '#lib/components/steps/Step2PreInductionChecks.svelte';
  import Step3AsaAirwayAssessment from '#lib/components/steps/Step3AsaAirwayAssessment.svelte';
  import Step4DrugsAndDoses from '#lib/components/steps/Step4DrugsAndDoses.svelte';
  import Step5AirwayManagement from '#lib/components/steps/Step5AirwayManagement.svelte';
  import Step6Monitoring from '#lib/components/steps/Step6Monitoring.svelte';
  import Step7TimedObservations from '#lib/components/steps/Step7TimedObservations.svelte';
  import Step8FluidsAndBloodLoss from '#lib/components/steps/Step8FluidsAndBloodLoss.svelte';
  import Step9RegionalNeuraxial from '#lib/components/steps/Step9RegionalNeuraxial.svelte';
  import Step10EventsAndComplications from '#lib/components/steps/Step10EventsAndComplications.svelte';
  import Step11RecoveryHandover from '#lib/components/steps/Step11RecoveryHandover.svelte';
  import Step12SummaryAndSignOff from '#lib/components/steps/Step12SummaryAndSignOff.svelte';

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
    if (d.identification.patientIdentifier.trim() === '') {
      found.push({
        id: 'identification-patientIdentifier',
        message: 'Patient identifier is required.'
      });
    }
    if (d.identification.anaesthetistName.trim() === '') {
      found.push({
        id: 'identification-anaesthetistName',
        message: 'Responsible anaesthetist is required.'
      });
    }
    if (d.identification.anaestheticTechnique === '') {
      found.push({
        id: 'identification-anaestheticTechnique',
        message: 'Anaesthetic technique is required.'
      });
    }
    if (d.asaAirway.asaStatus === '') {
      found.push({ id: 'asaAirway-asaStatus', message: 'ASA physical status is required.' });
    }
    if (d.airway.airwayTechnique === '') {
      found.push({
        id: 'airway-airwayTechnique',
        message: 'Airway-management technique is required.'
      });
    }
    if (d.signoff.anaesthetistSignature.trim() === '') {
      found.push({
        id: 'signoff-anaesthetistSignature',
        message: 'Anaesthetist signature is required.'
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
    assessment.result = calculateGrade(assessment.data);
    goto(`/anaesthetic-record/anaesthetic-records/${id}/report`);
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
    {isNew ? 'New anaesthetic record' : `Anaesthetic record ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the twelve sections; the completeness status and safety flags are computed on submit.
  </p>
  <FormProgress
    label="Record sections"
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

  <Form novalidate label="Anaesthetic record" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1CaseIdentification />
    </div>
    <div class="contents" data-step="2">
      <Step2PreInductionChecks />
    </div>
    <div class="contents" data-step="3">
      <Step3AsaAirwayAssessment />
    </div>
    <div class="contents" data-step="4">
      <Step4DrugsAndDoses />
    </div>
    <div class="contents" data-step="5">
      <Step5AirwayManagement />
    </div>
    <div class="contents" data-step="6">
      <Step6Monitoring />
    </div>
    <div class="contents" data-step="7">
      <Step7TimedObservations />
    </div>
    <div class="contents" data-step="8">
      <Step8FluidsAndBloodLoss />
    </div>
    <div class="contents" data-step="9">
      <Step9RegionalNeuraxial />
    </div>
    <div class="contents" data-step="10">
      <Step10EventsAndComplications />
    </div>
    <div class="contents" data-step="11">
      <Step11RecoveryHandover />
    </div>
    <div class="contents" data-step="12">
      <Step12SummaryAndSignOff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Submit &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
