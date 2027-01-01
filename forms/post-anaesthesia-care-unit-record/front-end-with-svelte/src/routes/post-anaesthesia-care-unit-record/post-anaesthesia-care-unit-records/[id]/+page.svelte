<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculatePacuGrade } from '#lib/engine/pacu-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Context from '#lib/components/steps/Step1Context.svelte';
  import Step2Identification from '#lib/components/steps/Step2Identification.svelte';
  import Step3Activity from '#lib/components/steps/Step3Activity.svelte';
  import Step4Respiration from '#lib/components/steps/Step4Respiration.svelte';
  import Step5Circulation from '#lib/components/steps/Step5Circulation.svelte';
  import Step6Consciousness from '#lib/components/steps/Step6Consciousness.svelte';
  import Step7OxygenSaturation from '#lib/components/steps/Step7OxygenSaturation.svelte';
  import Step8Observations from '#lib/components/steps/Step8Observations.svelte';
  import Step9Padss from '#lib/components/steps/Step9Padss.svelte';
  import Step10Summary from '#lib/components/steps/Step10Summary.svelte';

  const plural = 'post-anaesthesia-care-unit-records';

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
    if (d.context.nurseName.trim() === '') {
      found.push({ id: 'context-nurseName', message: 'Recording nurse name is required.' });
    }
    if (d.context.nurseRole === '') {
      found.push({ id: 'context-nurseRole', message: 'Recording staff role is required.' });
    }
    if (d.context.anaestheticTechnique === '') {
      found.push({
        id: 'context-anaestheticTechnique',
        message: 'Anaesthetic technique is required.'
      });
    }
    if (d.identification.patientIdentifier.trim() === '') {
      found.push({
        id: 'identification-patientIdentifier',
        message: 'Patient identifier is required.'
      });
    }
    if (d.identification.ageBand === '') {
      found.push({ id: 'identification-ageBand', message: 'Age band is required.' });
    }
    if (d.identification.sex === '') {
      found.push({ id: 'identification-sex', message: 'Sex is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculatePacuGrade(assessment.data);
    goto(`/post-anaesthesia-care-unit-record/${plural}/${id}/report`);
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
    {isNew ? 'New PACU record' : `PACU record ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the Modified Aldrete score and readiness band are computed on submit.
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

  <Form novalidate label="PACU recovery record" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Context />
    </div>
    <div class="contents" data-step="2">
      <Step2Identification />
    </div>
    <div class="contents" data-step="3">
      <Step3Activity />
    </div>
    <div class="contents" data-step="4">
      <Step4Respiration />
    </div>
    <div class="contents" data-step="5">
      <Step5Circulation />
    </div>
    <div class="contents" data-step="6">
      <Step6Consciousness />
    </div>
    <div class="contents" data-step="7">
      <Step7OxygenSaturation />
    </div>
    <div class="contents" data-step="8">
      <Step8Observations />
    </div>
    <div class="contents" data-step="9">
      <Step9Padss />
    </div>
    <div class="contents" data-step="10">
      <Step10Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
