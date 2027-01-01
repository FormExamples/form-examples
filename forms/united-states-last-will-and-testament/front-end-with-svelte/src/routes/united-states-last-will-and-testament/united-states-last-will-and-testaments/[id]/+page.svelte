<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { validateWill } from '#lib/engine/will-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleWills } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Testator from '#lib/components/steps/Step1Testator.svelte';
  import Step2Family from '#lib/components/steps/Step2Family.svelte';
  import Step3Estate from '#lib/components/steps/Step3Estate.svelte';
  import Step4Provisions from '#lib/components/steps/Step4Provisions.svelte';
  import Step5Execution from '#lib/components/steps/Step5Execution.svelte';
  import Step6SelfProving from '#lib/components/steps/Step6SelfProving.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample will plan (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleWills.find((s) => s.id === id)?.data;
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
    if (d.testator.testatorName.trim() === '') {
      found.push({ id: 'testator-testatorName', message: 'Testator name is required.' });
    }
    if (d.testator.state.trim() === '') {
      found.push({ id: 'testator-state', message: 'State of domicile is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = validateWill(assessment.data);
    goto(
      `/united-states-last-will-and-testament/united-states-last-will-and-testaments/${id}/report`
    );
  }

  function startOver() {
    const seed = sampleWills.find((s) => s.id === id)?.data;
    assessment.reset();
    assessment.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New United States Last Will and Testament' : `Will ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the six sections; the validity class, residuary total, estimated elective share, and
    flagged issues are computed on submit. This is a documentation instrument, not legal advice; the
    probate court decides whether a will is valid.
  </p>
  <FormProgress
    label="Will sections"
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

  <Form novalidate label="United States Last Will and Testament" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Testator />
    </div>
    <div class="contents" data-step="2">
      <Step2Family />
    </div>
    <div class="contents" data-step="3">
      <Step3Estate />
    </div>
    <div class="contents" data-step="4">
      <Step4Provisions />
    </div>
    <div class="contents" data-step="5">
      <Step5Execution />
    </div>
    <div class="contents" data-step="6">
      <Step6SelfProving />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Validate &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
