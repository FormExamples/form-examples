<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { validateApplication } from '#lib/engine/ss5-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleApplications } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Request from '#lib/components/steps/Step1Request.svelte';
  import Step2Applicant from '#lib/components/steps/Step2Applicant.svelte';
  import Step3Evidence from '#lib/components/steps/Step3Evidence.svelte';
  import Step4Filer from '#lib/components/steps/Step4Filer.svelte';
  import Step5TellSsa from '#lib/components/steps/Step5TellSsa.svelte';
  import Step6Summary from '#lib/components/steps/Step6Summary.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample certificate (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleApplications.find((s) => s.id === id)?.data;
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
    if (d.request.requestType === '') {
      found.push({ id: 'request-requestType', message: 'Type of request is required.' });
    }
    if (d.applicant.nameOnCard.trim() === '') {
      found.push({
        id: 'applicant-nameOnCard',
        message: 'Name to be shown on the card is required.'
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
    assessment.result = validateApplication(assessment.data);
    goto(
      `/united-states-social-security-card-application/united-states-social-security-card-applications/${id}/report`
    );
  }

  function startOver() {
    const seed = sampleApplications.find((s) => s.id === id)?.data;
    assessment.reset();
    assessment.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New Social Security card application' : `Application ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the six sections; the application class and flagged issues are computed on submit. This
    is documentation support, not legal advice, and the Social Security Administration decides every
    application. Do not enter the Social Security number.
  </p>
  <FormProgress
    label="Application sections"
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

  <Form novalidate label="Social Security card application" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Request />
    </div>
    <div class="contents" data-step="2">
      <Step2Applicant />
    </div>
    <div class="contents" data-step="3">
      <Step3Evidence />
    </div>
    <div class="contents" data-step="4">
      <Step4Filer />
    </div>
    <div class="contents" data-step="5">
      <Step5TellSsa />
    </div>
    <div class="contents" data-step="6">
      <Step6Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Check &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
