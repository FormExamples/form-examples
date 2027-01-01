<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateResponderGrade } from '#lib/engine/responder-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2RoleQualifications from '#lib/components/steps/Step2RoleQualifications.svelte';
  import Step3PhysicalFitness from '#lib/components/steps/Step3PhysicalFitness.svelte';
  import Step4ClinicalSkills from '#lib/components/steps/Step4ClinicalSkills.svelte';
  import Step5EquipmentVehicle from '#lib/components/steps/Step5EquipmentVehicle.svelte';
  import Step6CommunicationSkills from '#lib/components/steps/Step6CommunicationSkills.svelte';
  import Step7PsychologicalReadiness from '#lib/components/steps/Step7PsychologicalReadiness.svelte';
  import Step8OccupationalHealth from '#lib/components/steps/Step8OccupationalHealth.svelte';
  import Step9CpdTraining from '#lib/components/steps/Step9CpdTraining.svelte';
  import Step10FitnessDecision from '#lib/components/steps/Step10FitnessDecision.svelte';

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
    if (d.demographics.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Responder family name is required.' });
    }
    if (d.demographics.dateOfBirth === '') {
      found.push({ id: 'dob', message: 'Date of birth is required.' });
    }
    if (d.roleQualifications.roleType === '') {
      found.push({ id: 'roleType', message: 'Role type is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateResponderGrade(assessment.data);
    goto(`/first-responder-assessment/first-responder-assessments/${id}/report`);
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
    {isNew ? 'New first responder assessment' : `First responder assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; overall competency, fitness decision, and risk are computed on
    submit.
  </p>
  <FormProgress
    label="Assessment sections"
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

  <Form novalidate label="First responder assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2RoleQualifications />
    </div>
    <div class="contents" data-step="3">
      <Step3PhysicalFitness />
    </div>
    <div class="contents" data-step="4">
      <Step4ClinicalSkills />
    </div>
    <div class="contents" data-step="5">
      <Step5EquipmentVehicle />
    </div>
    <div class="contents" data-step="6">
      <Step6CommunicationSkills />
    </div>
    <div class="contents" data-step="7">
      <Step7PsychologicalReadiness />
    </div>
    <div class="contents" data-step="8">
      <Step8OccupationalHealth />
    </div>
    <div class="contents" data-step="9">
      <Step9CpdTraining />
    </div>
    <div class="contents" data-step="10">
      <Step10FitnessDecision />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
