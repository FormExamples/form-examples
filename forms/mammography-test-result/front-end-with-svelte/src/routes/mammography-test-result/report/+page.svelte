<script lang="ts">
  import { goto } from '$app/navigation';
  import { resultStore } from '#lib/stores/result.svelte.js';
  import { calculateGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';

  import { Button, ErrorSummary, Form } from '@lilydesignsystem/svelte-headless';

  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import Step1ReportIdentification from '#lib/components/steps/Step1ReportIdentification.svelte';
  import Step2ExaminationDetails from '#lib/components/steps/Step2ExaminationDetails.svelte';
  import Step3ClinicalHistory from '#lib/components/steps/Step3ClinicalHistory.svelte';
  import Step4Findings from '#lib/components/steps/Step4Findings.svelte';
  import Step5Measurements from '#lib/components/steps/Step5Measurements.svelte';
  import Step6Impression from '#lib/components/steps/Step6Impression.svelte';
  import Step7InterpretationSignOff from '#lib/components/steps/Step7InterpretationSignOff.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  function validate(): boolean {
    const d = resultStore.data;
    const found: { id: string; message: string }[] = [];
    if (d.reportingClinician.trim() === '') {
      found.push({ id: 'reportingClinician', message: 'Reporting clinician is required.' });
    }
    if (d.reportStatus === '') {
      found.push({ id: 'reportStatus', message: 'Report status is required.' });
    }
    if (d.examType === '') {
      found.push({ id: 'examType', message: 'Exam type is required.' });
    }
    if (d.impression.trim() === '') {
      found.push({ id: 'impression', message: 'Impression is required.' });
    }
    if (d.biRadsCategory === '') {
      found.push({
        id: 'biRadsCategory',
        message: 'BI-RADS final assessment category is required.'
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
    resultStore.result = calculateGrade(resultStore.data);
    goto('/mammography-test-result/report/view');
  }

  function startOver() {
    resultStore.reset();
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-gray-900">New mammography report</h1>
  <p class="mt-1 text-sm text-gray-600">
    Complete the seven sections; the four-axis interpretation grade is computed on submit from the
    ACR BI-RADS final assessment category.
  </p>
  <FormProgress
    label="Report sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={resultStore.data}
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

  <Form label="Mammography test result" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1ReportIdentification />
    </div>
    <div class="contents" data-step="2">
      <Step2ExaminationDetails />
    </div>
    <div class="contents" data-step="3">
      <Step3ClinicalHistory />
    </div>
    <div class="contents" data-step="4">
      <Step4Findings />
    </div>
    <div class="contents" data-step="5">
      <Step5Measurements />
    </div>
    <div class="contents" data-step="6">
      <Step6Impression />
    </div>
    <div class="contents" data-step="7">
      <Step7InterpretationSignOff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
