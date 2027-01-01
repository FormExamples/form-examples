<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateRespectGrade } from '#lib/engine/respect-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Personal from '#lib/components/steps/Step1Personal.svelte';
  import Step2Health from '#lib/components/steps/Step2Health.svelte';
  import Step3Preferences from '#lib/components/steps/Step3Preferences.svelte';
  import Step4Recommendations from '#lib/components/steps/Step4Recommendations.svelte';
  import Step5Cpr from '#lib/components/steps/Step5Cpr.svelte';
  import Step6Ceilings from '#lib/components/steps/Step6Ceilings.svelte';
  import Step7Capacity from '#lib/components/steps/Step7Capacity.svelte';
  import Step8SignOff from '#lib/components/steps/Step8SignOff.svelte';
  import Step9Summary from '#lib/components/steps/Step9Summary.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample plan (existing id) or a blank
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
    if (d.personal.personName.trim() === '') {
      found.push({ id: 'personal-personName', message: 'Name of the person is required.' });
    }
    if (d.personal.dateOfBirth.trim() === '') {
      found.push({ id: 'personal-dateOfBirth', message: 'Date of birth is required.' });
    }
    if (d.personal.identifier.trim() === '') {
      found.push({ id: 'personal-identifier', message: 'An identifier is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateRespectGrade(assessment.data);
    goto(`/recommended-summary-plan-for-emergency-care-and-treatment/plans/${id}/report`);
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
    {isNew ? 'New ReSPECT plan' : `ReSPECT plan ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; the completeness status and flags are computed on submit.
  </p>
  <FormProgress
    label="Plan sections"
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

  <Form novalidate label="ReSPECT plan" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Personal />
    </div>
    <div class="contents" data-step="2">
      <Step2Health />
    </div>
    <div class="contents" data-step="3">
      <Step3Preferences />
    </div>
    <div class="contents" data-step="4">
      <Step4Recommendations />
    </div>
    <div class="contents" data-step="5">
      <Step5Cpr />
    </div>
    <div class="contents" data-step="6">
      <Step6Ceilings />
    </div>
    <div class="contents" data-step="7">
      <Step7Capacity />
    </div>
    <div class="contents" data-step="8">
      <Step8SignOff />
    </div>
    <div class="contents" data-step="9">
      <Step9Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Check plan &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
