<script lang="ts">
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { OPTIONS } from '#lib/config/options.js';
  import {
    PARQ_CLEARANCE_LABELS,
    auditCDisplay,
    recommendationDisplay,
    riskBandDisplay
  } from '#lib/engine/grader.js';
  import { questionnaireStore } from '#lib/stores/questionnaire.svelte.js';

  const d = questionnaireStore.data;
  const result = $derived(questionnaireStore.result);
</script>

<Fieldset legend="14. Summary and Recommendation">
  <p class="hint">Computed results, the assessor's final call, and sign-off.</p>

  <dl class="space-y-2 text-sm">
    <div class="flex justify-between gap-4">
      <dt class="text-base-content/70">PAR-Q+ clearance</dt>
      <dd class="font-semibold">
        {result.parqPlusClearance ? PARQ_CLEARANCE_LABELS[result.parqPlusClearance] : '—'}
      </dd>
    </div>
    <div class="flex justify-between gap-4">
      <dt class="text-base-content/70">AUDIT-C</dt>
      <dd class="font-semibold">
        {auditCDisplay(result)}
      </dd>
    </div>
    <div class="flex justify-between gap-4">
      <dt class="text-base-content/70">Computed risk band</dt>
      <dd class="font-semibold">
        {riskBandDisplay(result, result.computedRiskBand)}
      </dd>
    </div>
    <div class="flex justify-between gap-4">
      <dt class="text-base-content/70">Computed recommendation</dt>
      <dd class="font-semibold">
        {recommendationDisplay(result.computedRecommendation)}
      </dd>
    </div>
  </dl>

  {#if result.flags.length > 0}
    <Alert type="warning" class="mt-4">
      {result.flags.length} safety flag{result.flags.length === 1 ? '' : 's'} raised. Flags are never
      suppressed by an override below.
    </Alert>
  {/if}

  <Field
    label="Override risk band"
    inputId="summary-overrideRiskBand"
    description="Leave unset to accept the computed risk band. Setting a different value requires a reason."
  >
    <Select
      id="summary-overrideRiskBand"
      aria-describedby="summary-overrideRiskBand-desc"
      label="Override risk band"
      bind:value={d.summary.overrideRiskBand}
    >
      <option value="">— Use computed value —</option>
      {#each OPTIONS.riskBand as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  {#if d.summary.overrideRiskBand && d.summary.overrideRiskBand !== result.computedRiskBand}
    <Field label="Override reason" inputId="summary-overrideReason" required>
      <TextAreaInput
        autoResize
        id="summary-overrideReason"
        label="Override reason"
        rows={2}
        bind:value={d.summary.overrideReason}
        required
      />
    </Field>
  {/if}
  <Field label="Notes" inputId="summary-notes">
    <TextAreaInput
      autoResize
      id="summary-notes"
      label="Notes"
      rows={3}
      bind:value={d.summary.notes}
    />
  </Field>
  <Field
    label="Signed by"
    inputId="summary-signedByName"
    required
    description="Electronic signature — required before the report is final."
  >
    <TextInput
      id="summary-signedByName"
      aria-describedby="summary-signedByName-desc"
      label="Signed by"
      bind:value={d.summary.signedByName}
      required
    />
  </Field>
</Fieldset>
