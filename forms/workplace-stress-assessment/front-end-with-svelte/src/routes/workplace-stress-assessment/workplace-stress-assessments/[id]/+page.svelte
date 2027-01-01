<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeStress } from '#lib/engine/stress-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2Demands from '#lib/components/steps/Step2Demands.svelte';
  import Step3Control from '#lib/components/steps/Step3Control.svelte';
  import Step4ManagerSupport from '#lib/components/steps/Step4ManagerSupport.svelte';
  import Step5PeerSupport from '#lib/components/steps/Step5PeerSupport.svelte';
  import Step6Relationships from '#lib/components/steps/Step6Relationships.svelte';
  import Step7RoleClarity from '#lib/components/steps/Step7RoleClarity.svelte';
  import Step8OrganisationalChange from '#lib/components/steps/Step8OrganisationalChange.svelte';
  import Step9AdditionalComments from '#lib/components/steps/Step9AdditionalComments.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample assessment (existing id) or a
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
    if (d.demographics.department === '') {
      found.push({ id: 'department', message: 'Please select your department or team.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeStress(assessment.data);
    goto(`/workplace-stress-assessment/workplace-stress-assessments/${id}/report`);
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
    {isNew ? 'New workplace stress survey' : `Workplace stress survey ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; your domain scores and overall concern level are computed on submit.
    Responses are anonymous.
  </p>
  <FormProgress
    label="Survey sections"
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

  <Form novalidate label="Workplace stress assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2Demands />
    </div>
    <div class="contents" data-step="3">
      <Step3Control />
    </div>
    <div class="contents" data-step="4">
      <Step4ManagerSupport />
    </div>
    <div class="contents" data-step="5">
      <Step5PeerSupport />
    </div>
    <div class="contents" data-step="6">
      <Step6Relationships />
    </div>
    <div class="contents" data-step="7">
      <Step7RoleClarity />
    </div>
    <div class="contents" data-step="8">
      <Step8OrganisationalChange />
    </div>
    <div class="contents" data-step="9">
      <Step9AdditionalComments />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
