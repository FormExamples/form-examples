<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { formState } from '$stores/formState.svelte';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeObjective } from '$engine/composite-grader';
  import { steps } from '#lib/config/steps.js';
  import { sampleObjectives } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step01 from '#lib/components/steps/Step01ReporterAndCycle.svelte';
  import Step02 from '#lib/components/steps/Step02Objective.svelte';
  import Step03 from '#lib/components/steps/Step03Participants.svelte';
  import Step04 from '#lib/components/steps/Step04StrategicAlignment.svelte';
  import Step05 from '#lib/components/steps/Step05KeyResults.svelte';
  import Step06 from '#lib/components/steps/Step06Initiatives.svelte';
  import Step07 from '#lib/components/steps/Step07Risks.svelte';
  import Step08 from '#lib/components/steps/Step08CheckIn.svelte';
  import Step09 from '#lib/components/steps/Step09Forecast.svelte';
  import Step10 from '#lib/components/steps/Step10ScoreAndSignOff.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample objective (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleObjectives.find((s) => s.id === id)?.data;
    if (formState.id !== id) {
      formState.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = formState.data;
    const found: { id: string; message: string }[] = [];
    if (d.objective.obj_title.trim() === '') {
      found.push({ id: 'objTitle', message: 'Objective title is required.' });
    }
    if (d.reporter.name.trim() === '') {
      found.push({ id: 'reporterName', message: 'Reporter name is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    formState.result = gradeObjective(formState.buildAssessment());
    goto(`/objectives-and-key-results-tracker/objectives-and-key-results-trackers/${id}/report`);
  }

  function startOver() {
    const seed = sampleObjectives.find((s) => s.id === id)?.data;
    formState.reset();
    formState.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New objective' : `Objective ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the composite RAG band and flags are computed on submit.
  </p>
  <FormProgress
    label="Tracker sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={formState.data}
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

  <RestoreBanner show={formState.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="Objectives and key results tracker" onsubmit={submit}>
    <div class="space-y-6">
      <div class="contents" data-step="01">
        <Step01 />
      </div>
      <div class="contents" data-step="02">
        <Step02 />
      </div>
      <div class="contents" data-step="03">
        <Step03 />
      </div>
      <div class="contents" data-step="04">
        <Step04 />
      </div>
      <div class="contents" data-step="05">
        <Step05 />
      </div>
      <div class="contents" data-step="06">
        <Step06 />
      </div>
      <div class="contents" data-step="07">
        <Step07 />
      </div>
      <div class="contents" data-step="08">
        <Step08 />
      </div>
      <div class="contents" data-step="09">
        <Step09 />
      </div>
      <div class="contents" data-step="10">
        <Step10 />
      </div>
    </div>

    <div class="button-group mt-6">
      <Button type="submit" data-variant="primary">Compute RAG &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
