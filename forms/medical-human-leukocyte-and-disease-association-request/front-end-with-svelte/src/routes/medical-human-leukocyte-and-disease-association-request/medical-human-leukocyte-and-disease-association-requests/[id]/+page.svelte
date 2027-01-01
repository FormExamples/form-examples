<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';
  import { selectedTests } from '#lib/engine/tests.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Patient from '#lib/components/steps/Step1Patient.svelte';
  import Step2Referrer from '#lib/components/steps/Step2Referrer.svelte';
  import Step3Tests from '#lib/components/steps/Step3Tests.svelte';
  import Step4ClinicalDetails from '#lib/components/steps/Step4ClinicalDetails.svelte';
  import Step5UrgencyRisk from '#lib/components/steps/Step5UrgencyRisk.svelte';
  import Step6RequesterConsent from '#lib/components/steps/Step6RequesterConsent.svelte';
  import Step7Sample from '#lib/components/steps/Step7Sample.svelte';
  import Step8Laboratory from '#lib/components/steps/Step8Laboratory.svelte';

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
    if (d.patient.familyName.trim() === '') {
      found.push({ id: 'patient-familyName', message: 'Patient family name is required.' });
    }
    if (d.patient.birthDate === '') {
      found.push({ id: 'patient-birthDate', message: 'Patient date of birth is required.' });
    }
    if (selectedTests(d).length === 0) {
      found.push({ id: 'tests-hlaA29', message: 'Tick at least one test.' });
    }
    if (d.referrer.clinicianName.trim() === '') {
      found.push({ id: 'referrer-clinicianName', message: 'Referrer name is required.' });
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
    goto(
      `/medical-human-leukocyte-and-disease-association-request/medical-human-leukocyte-and-disease-association-requests/${id}/report`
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
    {isNew ? 'New HLA disease association request' : `HLA disease association request ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eight sections; the four-axis grade, recommendation, and safety flags are computed
    on submit.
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

  <RestoreBanner show={assessment.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="HLA disease association request" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Patient />
    </div>
    <div class="contents" data-step="2">
      <Step2Referrer />
    </div>
    <div class="contents" data-step="3">
      <Step3Tests />
    </div>
    <div class="contents" data-step="4">
      <Step4ClinicalDetails />
    </div>
    <div class="contents" data-step="5">
      <Step5UrgencyRisk />
    </div>
    <div class="contents" data-step="6">
      <Step6RequesterConsent />
    </div>
    <div class="contents" data-step="7">
      <Step7Sample />
    </div>
    <div class="contents" data-step="8">
      <Step8Laboratory />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
