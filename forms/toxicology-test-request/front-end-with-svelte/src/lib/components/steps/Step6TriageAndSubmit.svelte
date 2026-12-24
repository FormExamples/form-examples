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
    timingLabel,
    timingColor,
    triageTierLabel,
    triageTierColor,
    recommendationLabel,
    recommendationColor
  } from '#lib/engine/utils.js';

  const d = request.data.triage;

  // Live preview of the four-axis vetting grade as the request is edited.
  const preview = $derived(calculateGrade(request.data));
</script>

<Fieldset legend="6. Triage and Submit">
  <p class="hint">
    Requested urgency, setting, and notes. Submit to compute the four-axis grade and flags.
  </p>

  <Field label="Requested urgency" inputId="urgency" required>
    <Select id="urgency" label="Requested urgency" bind:value={d.urgency} required>
      <option value="">— Select —</option>
      <option value="routine">Routine</option>
      <option value="urgent">Urgent</option>
      <option value="stat">Stat</option>
    </Select>
  </Field>

  <Field label="Requested-by date" inputId="requestedByDate">
    <DateInput id="requestedByDate" label="Requested-by date" bind:value={d.requestedByDate} />
  </Field>

  <Field label="Care setting" inputId="setting">
    <Select id="setting" label="Care setting" bind:value={d.setting}>
      <option value="">— Select —</option>
      <option value="outpatient">Outpatient</option>
      <option value="inpatient">Inpatient</option>
      <option value="community">Community</option>
      <option value="emergency">Emergency</option>
    </Select>
  </Field>

  {#if preview.triageTier === 'stat'}
    <Alert type="error" heading="Stat triage">
      <p>
        This request escalates to stat handling (deliberate overdose or a symptomatic patient).
        Process immediately and phone the result.
      </p>
    </Alert>
  {:else if preview.timingBand === 'invalid'}
    <Alert type="warning" heading="Invalid ingestion timing">
      <p>A paracetamol level has been requested before the nomogram is interpretable (&lt; 4 h).</p>
    </Alert>
  {/if}

  <div class="my-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
    <div class="rounded-lg border border-base-300 p-3">
      <div class="mb-1 text-xs font-semibold text-base-content/60">Axis A — Appropriateness</div>
      <Badge
        label={`${preview.appropriatenessScore}/9 · ${appropriatenessLabel(preview.appropriatenessBand)}`}
        color={appropriatenessColor(preview.appropriatenessBand)}
      />
    </div>
    <div class="rounded-lg border border-base-300 p-3">
      <div class="mb-1 text-xs font-semibold text-base-content/60">Axis B — Ingestion timing</div>
      <Badge label={timingLabel(preview.timingBand)} color={timingColor(preview.timingBand)} />
    </div>
    <div class="rounded-lg border border-base-300 p-3">
      <div class="mb-1 text-xs font-semibold text-base-content/60">Axis C — Completeness</div>
      <span class="text-lg font-bold text-base-content">{preview.completenessPercent}%</span>
    </div>
    <div class="rounded-lg border border-base-300 p-3">
      <div class="mb-1 text-xs font-semibold text-base-content/60">Axis D — Triage</div>
      <Badge
        label={triageTierLabel(preview.triageTier)}
        color={triageTierColor(preview.triageTier)}
      />
      <div class="mt-1 text-xs text-base-content/60">{preview.targetTimeframe}</div>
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
