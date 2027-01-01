<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { requestStore } from '#lib/stores/result.svelte.js';
  import { calculateGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleReferrals } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import FormDataTransfer from '#lib/components/ui/FormDataTransfer.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';

  import Step1ReferringClinician from '#lib/components/steps/Step1ReferringClinician.svelte';
  import Step2PatientIdentification from '#lib/components/steps/Step2PatientIdentification.svelte';
  import Step3ReferralReason from '#lib/components/steps/Step3ReferralReason.svelte';
  import Step4Symptoms from '#lib/components/steps/Step4Symptoms.svelte';
  import Step5RedFlagsAndInvestigations from '#lib/components/steps/Step5RedFlagsAndInvestigations.svelte';
  import Step6CardiacHistory from '#lib/components/steps/Step6CardiacHistory.svelte';
  import Step7Triage from '#lib/components/steps/Step7Triage.svelte';
  import Step8ReviewAndSubmit from '#lib/components/steps/Step8ReviewAndSubmit.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample referral (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleReferrals.find((s) => s.id === id)?.request;
    if (requestStore.id !== id) {
      requestStore.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = requestStore.data;
    const found: { id: string; message: string }[] = [];
    if (d.clinician.clinicianName.trim() === '') {
      found.push({ id: 'referringClinician', message: 'Referring clinician is required.' });
    }
    if (d.patient.nhsNumber.trim() === '') {
      found.push({ id: 'nhsNumber', message: 'NHS number is required.' });
    }
    if (d.request.requestedService === '') {
      found.push({ id: 'requestedService', message: 'Requested service is required.' });
    }
    if (d.request.referralReason === '') {
      found.push({ id: 'referralReason', message: 'Primary reason for referral is required.' });
    }
    if (d.request.clinicalQuestion.trim() === '') {
      found.push({ id: 'clinicalQuestion', message: 'Specific clinical question is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    requestStore.result = calculateGrade(requestStore.data);
    goto(`/cardiology-request/cardiology-requests/${id}/report`);
  }

  function startOver() {
    const seed = sampleReferrals.find((s) => s.id === id)?.request;
    requestStore.reset();
    requestStore.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New cardiology referral' : `Cardiology referral ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eight sections; the four-axis vetting grade is computed on submit.
  </p>
  <FormDataTransfer
    slug="cardiology-request"
    getState={() => requestStore.data}
    setState={(parsed) => requestStore.importData(parsed)}
  />
  <RestoreBanner show={requestStore.hadDraftAtLoad} onDiscard={startOver} />

  <FormProgress
    label="Referral sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={requestStore.data}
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

  <Form novalidate label="Cardiology request" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1ReferringClinician />
    </div>
    <div class="contents" data-step="2">
      <Step2PatientIdentification />
    </div>
    <div class="contents" data-step="3">
      <Step3ReferralReason />
    </div>
    <div class="contents" data-step="4">
      <Step4Symptoms />
    </div>
    <div class="contents" data-step="5">
      <Step5RedFlagsAndInvestigations />
    </div>
    <div class="contents" data-step="6">
      <Step6CardiacHistory />
    </div>
    <div class="contents" data-step="7">
      <Step7Triage />
    </div>
    <div class="contents" data-step="8">
      <Step8ReviewAndSubmit />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view vetting report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
