<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeSafety } from '#lib/engine/safety-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1SiteDetails from '#lib/components/steps/Step1SiteDetails.svelte';
  import Step2PPEHazardControls from '#lib/components/steps/Step2PPEHazardControls.svelte';
  import Step3ChemicalBiologicalHazards from '#lib/components/steps/Step3ChemicalBiologicalHazards.svelte';
  import Step4ElectricalSafety from '#lib/components/steps/Step4ElectricalSafety.svelte';
  import Step5FireSafety from '#lib/components/steps/Step5FireSafety.svelte';
  import Step6ErgonomicsManualHandling from '#lib/components/steps/Step6ErgonomicsManualHandling.svelte';
  import Step7EmergencyProcedures from '#lib/components/steps/Step7EmergencyProcedures.svelte';
  import Step8TrainingCompetence from '#lib/components/steps/Step8TrainingCompetence.svelte';
  import Step9IncidentReporting from '#lib/components/steps/Step9IncidentReporting.svelte';
  import Step10SignoffActionPlan from '#lib/components/steps/Step10SignoffActionPlan.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample audit (existing id) or a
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
    if (d.siteDetails.auditorName.trim() === '') {
      found.push({ id: 'auditorName', message: 'Auditor name is required.' });
    }
    if (d.siteDetails.siteName.trim() === '') {
      found.push({ id: 'siteName', message: 'Site name is required.' });
    }
    if (d.siteDetails.auditDate === '') {
      found.push({ id: 'auditDate', message: 'Audit date is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeSafety(assessment.data);
    goto(`/workplace-safety-assessment/workplace-safety-assessments/${id}/report`);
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
    {isNew ? 'New workplace safety audit' : `Workplace safety audit ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the overall outcome and findings are computed on submit.
  </p>
  <FormProgress
    label="Audit sections"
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

  <Form novalidate label="Workplace safety assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1SiteDetails />
    </div>
    <div class="contents" data-step="2">
      <Step2PPEHazardControls />
    </div>
    <div class="contents" data-step="3">
      <Step3ChemicalBiologicalHazards />
    </div>
    <div class="contents" data-step="4">
      <Step4ElectricalSafety />
    </div>
    <div class="contents" data-step="5">
      <Step5FireSafety />
    </div>
    <div class="contents" data-step="6">
      <Step6ErgonomicsManualHandling />
    </div>
    <div class="contents" data-step="7">
      <Step7EmergencyProcedures />
    </div>
    <div class="contents" data-step="8">
      <Step8TrainingCompetence />
    </div>
    <div class="contents" data-step="9">
      <Step9IncidentReporting />
    </div>
    <div class="contents" data-step="10">
      <Step10SignoffActionPlan />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute outcome &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
