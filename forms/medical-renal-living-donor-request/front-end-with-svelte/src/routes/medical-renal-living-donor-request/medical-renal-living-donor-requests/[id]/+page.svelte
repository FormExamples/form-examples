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

  import Step1Donor from '#lib/components/steps/Step1Donor.svelte';
  import Step2Recipient from '#lib/components/steps/Step2Recipient.svelte';
  import Step3PathwayAbo from '#lib/components/steps/Step3PathwayAbo.svelte';
  import Step4Tests from '#lib/components/steps/Step4Tests.svelte';
  import Step5Requester from '#lib/components/steps/Step5Requester.svelte';
  import Step6Sample from '#lib/components/steps/Step6Sample.svelte';
  import Step7Laboratory from '#lib/components/steps/Step7Laboratory.svelte';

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
    if (d.donor.familyName.trim() === '') {
      found.push({ id: 'donor-familyName', message: 'Donor family name is required.' });
    }
    if (d.donor.birthDate === '') {
      found.push({ id: 'donor-birthDate', message: 'Donor date of birth is required.' });
    }
    if (d.pathway.donationPathway === '') {
      found.push({ id: 'pathway-donationPathway', message: 'Donation pathway is required.' });
    }
    if (selectedTests(d).length === 0) {
      found.push({ id: 'tests-testDetail', message: 'Tick at least one test.' });
    }
    if (d.requester.clinicianName.trim() === '') {
      found.push({ id: 'requester-clinicianName', message: 'Requester name is required.' });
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
    goto(`/medical-renal-living-donor-request/medical-renal-living-donor-requests/${id}/report`);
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
    {isNew ? 'New renal living donor request' : `Renal living donor request ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the seven sections; the four-axis grade, recommendation, and safety flags are computed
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

  <Form novalidate label="Renal transplant recipient request" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Donor />
    </div>
    <div class="contents" data-step="2">
      <Step2Recipient />
    </div>
    <div class="contents" data-step="3">
      <Step3PathwayAbo />
    </div>
    <div class="contents" data-step="4">
      <Step4Tests />
    </div>
    <div class="contents" data-step="5">
      <Step5Requester />
    </div>
    <div class="contents" data-step="6">
      <Step6Sample />
    </div>
    <div class="contents" data-step="7">
      <Step7Laboratory />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
