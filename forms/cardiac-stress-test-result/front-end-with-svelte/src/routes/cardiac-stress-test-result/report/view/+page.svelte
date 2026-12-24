<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { resultStore } from '#lib/stores/result.svelte.js';
  import Badge from '#lib/components/ui/Badge.svelte';
  import { Button } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import {
    resultClassificationLabel,
    resultClassificationColor,
    abnormalitySeverityLabel,
    abnormalitySeverityColor,
    followUpUrgencyLabel,
    followUpUrgencyColor,
    priorityColor,
    testTypeLabel,
    bloodPressureResponseLabel,
    reportStatusLabel
  } from '#lib/engine/utils.js';

  const data = $derived(resultStore.data);
  const result = $derived(resultStore.result);
  const incomplete = $derived(result?.flags.find((f) => f.flagId === 'F-INCOMPLETE-REPORT-001'));

  $effect(() => {
    if (!resultStore.result) {
      goto('/cardiac-stress-test-result/report');
    }
  });

  let pdfError = $state('');

  async function downloadPDF() {
    pdfError = '';
    try {
      const res = await renderPdf({ data: resultStore.data, result: resultStore.result });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cardiac-stress-test-result-${new Date().toISOString().slice(0, 10)}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        pdfError = 'Failed to generate PDF. Please try again.';
      }
    } catch {
      pdfError = 'Failed to generate PDF. Please check your connection and try again.';
    }
  }

  function structuredFindings() {
    const list: string[] = [];
    if (data.ischaemicStChanges) list.push('Ischaemic ST changes induced');
    if (data.chestPainInduced) list.push('Chest pain induced');
    if (data.arrhythmiaInduced) list.push('Arrhythmia induced');
    if (data.terminatedEarly) list.push('Terminated early (submaximal)');
    if (data.testPositive) list.push('Conclusion: positive');
    if (data.testNegative) list.push('Conclusion: negative');
    if (data.testInconclusive) list.push('Conclusion: inconclusive');
    return list;
  }
</script>

{#if result}
  <header class="border-b border-gray-200 bg-white shadow-sm no-print">
    <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
      <h1 class="text-lg font-bold text-gray-900">Cardiac stress test report</h1>
      <div class="flex items-center gap-3">
        {#if pdfError}
          <span class="text-sm text-red-600">{pdfError}</span>
        {/if}
        <Button data-variant="primary" onclick={downloadPDF}>Download PDF</Button>
        <Button data-variant="secondary" onclick={() => window.print()}>Print</Button>
        <Button data-variant="secondary" onclick={() => goto('/cardiac-stress-test-result/report')}>
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <!-- Critical-result alert -->
    {#if result.followUpUrgency === 'critical-alert'}
      <Alert type="error" heading="Critical-result alert" class="mb-6">
        <p>
          This report contains a critical result. {data.criticalResultCommunicated
            ? 'The result has been recorded as communicated.'
            : 'The result has NOT yet been recorded as communicated to the referrer.'}
        </p>
      </Alert>
    {/if}

    {#if incomplete}
      <Alert type="warning" role="status" heading="Report incomplete" class="mb-6">
        <p>{incomplete.description} Any result shown is provisional ("at least").</p>
      </Alert>
    {/if}

    <!-- Four-axis interpretation grade -->
    <div class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-xl border border-gray-200 bg-white p-4 text-center">
        <div class="mb-2 text-xs font-semibold uppercase text-gray-500">Classification</div>
        <Badge
          label={resultClassificationLabel(result.resultClassification)}
          color={resultClassificationColor(result.resultClassification)}
        />
      </div>
      <div class="rounded-xl border border-gray-200 bg-white p-4 text-center">
        <div class="mb-2 text-xs font-semibold uppercase text-gray-500">Severity</div>
        <Badge
          label={abnormalitySeverityLabel(result.abnormalitySeverity)}
          color={abnormalitySeverityColor(result.abnormalitySeverity)}
        />
        {#if result.reportingCategory}
          <div class="mt-1 text-xs text-gray-500">{result.reportingCategory}</div>
        {/if}
      </div>
      <div class="rounded-xl border border-gray-200 bg-white p-4 text-center">
        <div class="mb-2 text-xs font-semibold uppercase text-gray-500">Completeness</div>
        <div class="text-2xl font-bold text-gray-900">{result.reportCompletenessPercent}%</div>
      </div>
      <div class="rounded-xl border border-gray-200 bg-white p-4 text-center">
        <div class="mb-2 text-xs font-semibold uppercase text-gray-500">Follow-up urgency</div>
        <Badge
          label={followUpUrgencyLabel(result.followUpUrgency)}
          color={followUpUrgencyColor(result.followUpUrgency)}
        />
        <div class="mt-1 text-xs text-gray-500">{result.targetTimeframe}</div>
      </div>
    </div>

    <div class="mb-6 rounded-xl border border-gray-200 bg-white p-6">
      <h2 class="mb-2 text-lg font-bold text-gray-900">Recommendation</h2>
      <p class="text-sm text-gray-700">
        {result.recommendedAction || 'Incomplete: record the missing items first.'}
      </p>
      <p class="mt-2 text-xs text-gray-500">
        Overall recommendation: <span class="font-semibold">
          {result.recommendation || 'Incomplete'}
        </span>
        · Graded
        {new Date(result.gradedAt).toLocaleString()}
      </p>
    </div>

    <!-- Safety flags -->
    {#if result.flags.length > 0}
      <div class="mb-6 rounded-xl border border-red-200 bg-white p-6">
        <h2 class="mb-4 text-lg font-bold text-red-800">Safety flags</h2>
        <div class="space-y-2">
          {#each result.flags as flag (flag.flagId)}
            <div
              class="flex items-start gap-3 rounded-lg border p-3 {priorityColor(flag.priority)}"
            >
              <span
                class="mt-0.5 rounded px-2 py-0.5 text-xs font-bold uppercase {priorityColor(
                  flag.priority
                )}"
              >
                {flag.priority}
              </span>
              <div>
                <span class="font-medium">{flag.category}:</span>
                {flag.description}
                <div class="mt-0.5 text-xs opacity-80">{flag.suggestedAction}</div>
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- Report body -->
    <div class="mb-6 rounded-xl border border-gray-200 bg-white p-6">
      <h2 class="mb-4 text-lg font-bold text-gray-900">Report</h2>
      <dl class="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt class="font-medium text-gray-600">Reporting clinician</dt>
          <dd>{data.reportingClinician || 'N/A'}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">Originating request</dt>
          <dd>{data.originatingRequestReference || 'N/A'}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">Test type</dt>
          <dd>{testTypeLabel(data.testType)}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">Report status</dt>
          <dd>{reportStatusLabel(data.reportStatus)}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">Protocol</dt>
          <dd>{data.protocol || 'N/A'}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">Max heart rate (bpm)</dt>
          <dd>{data.maximumHeartRateBpm ?? 'N/A'}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">Percent-predicted HR (%)</dt>
          <dd>{data.percentPredictedHeartRate ?? 'N/A'}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">Exercise duration (min)</dt>
          <dd>{data.exerciseDurationMinutes ?? 'N/A'}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">METs achieved</dt>
          <dd>{data.metsAchieved ?? 'N/A'}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">Peak blood pressure</dt>
          <dd>{data.peakBloodPressure || 'N/A'}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">BP response</dt>
          <dd>{bloodPressureResponseLabel(data.bloodPressureResponse)}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-600">Duke treadmill score</dt>
          <dd>{data.dukeTreadmillScore ?? 'N/A'}</dd>
        </div>
      </dl>

      <h3 class="mt-4 mb-1 font-semibold text-gray-700">Clinical history</h3>
      <p class="text-sm text-gray-700">{data.clinicalHistory || 'Not specified'}</p>

      <h3 class="mt-4 mb-1 font-semibold text-gray-700">Findings</h3>
      {#if structuredFindings().length > 0}
        <ul class="mt-1 list-disc pl-5 text-sm text-gray-700">
          {#each structuredFindings() as f (f)}
            <li>{f}</li>
          {/each}
        </ul>
      {:else}
        <p class="text-sm text-gray-700">No structured findings</p>
      {/if}
      <p class="mt-2 text-sm text-gray-600">
        Reason for termination: {data.reasonForTermination || 'N/A'}
      </p>

      <h3 class="mt-4 mb-1 font-semibold text-gray-700">Impression</h3>
      <p class="text-sm text-gray-700">{data.impression || 'Not specified'}</p>
      <p class="mt-1 text-sm text-gray-600">
        Reporting category: {data.reportingCategory || 'N/A'}
      </p>
      <p class="mt-1 text-sm text-gray-600">
        Recommended follow-up: {data.recommendedFollowUp || 'None'}
      </p>
    </div>

    <!-- Fired rules -->
    {#if result.firedRules.length > 0}
      <div class="mb-6 rounded-xl border border-gray-200 bg-white p-6">
        <h2 class="mb-4 text-lg font-bold text-gray-900">Fired rules (audit trail)</h2>
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b text-left text-gray-600">
              <th class="pb-2 pr-4">Rule</th>
              <th class="pb-2 pr-4">Axis</th>
              <th class="pb-2">Description</th>
            </tr>
          </thead>
          <tbody>
            {#each result.firedRules as rule (rule.ruleId)}
              <tr class="border-b border-gray-100">
                <td class="py-2 pr-4 font-mono text-xs text-gray-500">{rule.ruleId}</td>
                <td class="py-2 pr-4">{rule.axis}</td>
                <td class="py-2">{rule.description}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </main>
{/if}
