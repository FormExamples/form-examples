<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { DateInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Badge from '#lib/components/ui/Badge.svelte';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { request } from '#lib/stores/request.svelte.js';
  import { calculateGrade } from '#lib/engine/grader.js';
  import {
    appropriatenessLabel,
    appropriatenessColor,
    triageTierLabel,
    triageTierColor,
    riskBandLabel,
    riskBandColor,
    recommendationLabel,
    recommendationColor
  } from '#lib/engine/utils.js';

  const d = request.data.triage;

  // Live preview of the four-axis vetting grade as the request is edited.
  const preview = $derived(calculateGrade(request.data));
</script>

<Fieldset legend="8. Triage and Submit">
  <p class="hint">
    Requested urgency and setting, plus the live four-axis vetting grade and recommendation.
  </p>

  <Field label="Requested urgency" inputId="urgency" required>
    <Select id="urgency" label="Requested urgency" bind:value={d.urgency} required>
      <option value="">Select…</option>
      <option value="routine">Routine</option>
      <option value="urgent">Urgent</option>
      <option value="two-week-wait">Two-week wait (suspected cancer)</option>
      <option value="emergency">Emergency</option>
    </Select>
  </Field>

  <Field label="Requested-by date" inputId="requestedByDate">
    <DateInput id="requestedByDate" label="Requested-by date" bind:value={d.requestedByDate} />
  </Field>

  <Field label="Setting" inputId="setting">
    <Select id="setting" label="Setting" bind:value={d.setting}>
      <option value="">Select…</option>
      <option value="outpatient">Outpatient</option>
      <option value="day-case">Day-case</option>
      <option value="inpatient">Inpatient</option>
      <option value="community">Community</option>
    </Select>
  </Field>

  {#if preview.triageTier === 'emergency'}
    <Alert type="error" heading="Emergency triage">
      <p>
        This request contains an acute red flag (active GI bleeding). Divert to the emergency
        pathway now; do not wait for a routine list.
      </p>
    </Alert>
  {:else if preview.twoWeekWaitEligible}
    <Alert type="warning" heading="Suspected-cancer two-week-wait">
      <p>
        This request meets NICE NG12 / DG56 criteria and has been escalated to the two-week-wait
        pathway.
      </p>
    </Alert>
  {/if}

  <div class="my-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
    <div class="rounded-lg border border-base-300 p-3">
      <div class="mb-1 text-xs font-semibold text-base-content/60">Axis A — Appropriateness</div>
      <Badge
        label={`${appropriatenessLabel(preview.appropriatenessBand)} (${preview.appropriatenessScore}/9)`}
        color={appropriatenessColor(preview.appropriatenessBand)}
      />
    </div>
    <div class="rounded-lg border border-base-300 p-3">
      <div class="mb-1 text-xs font-semibold text-base-content/60">
        Axis B — Cancer-pathway urgency
      </div>
      <Badge
        label={triageTierLabel(preview.triageTier)}
        color={triageTierColor(preview.triageTier)}
      />
      <div class="mt-1 text-xs text-base-content/60">{preview.targetTimeframe}</div>
    </div>
    <div class="rounded-lg border border-base-300 p-3">
      <div class="mb-1 text-xs font-semibold text-base-content/60">Axis C — Completeness</div>
      <span class="text-lg font-bold text-base-content">{preview.completenessPercent}%</span>
    </div>
    <div class="rounded-lg border border-base-300 p-3">
      <div class="mb-1 text-xs font-semibold text-base-content/60">Axis D — Pre-procedure risk</div>
      <Badge label={riskBandLabel(preview.riskBand)} color={riskBandColor(preview.riskBand)} />
      <div class="mt-1 text-xs text-base-content/60">
        Bleeding points {preview.bleedingPoints}, comorbidity points {preview.comorbidityPoints} (local
        count)
      </div>
    </div>
  </div>

  <div class="my-4 rounded-lg border border-base-300 p-3">
    <div class="mb-1 text-xs font-semibold text-base-content/60">Overall recommendation</div>
    <Badge
      label={recommendationLabel(preview.recommendation)}
      color={recommendationColor(preview.recommendation)}
    />
  </div>

  <Field label="Notes" inputId="notes">
    <TextAreaInput
      autoResize
      id="notes"
      label="Notes"
      rows={3}
      placeholder="Free-text notes accompanying the request…"
      bind:value={d.notes}
    />
  </Field>
</Fieldset>
