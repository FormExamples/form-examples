<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { gradeBhutani } from '#lib/engine/bhutani-grader.js';
  import {
    riskZoneColor,
    riskZoneText,
    thresholdStatus,
    thresholdText
  } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const m = assessment.data.measurement;
  const grade = $derived(gradeBhutani(assessment.data));
</script>

<Fieldset legend="Step 3 of 5 — Bilirubin measurement">
  <p class="hint">
    Age at measurement (nomogram x-axis) and total serum bilirubin (y-axis). The risk zone and
    treatment thresholds update live.
  </p>

  <Field
    label="Age at measurement (hours)"
    description="Hours since birth. The nomogram covers 12 to 148 hours; the NICE thresholds apply from birth."
    required
    inputId="measurement-ageHours"
  >
    <NumberInput
      id="measurement-ageHours"
      aria-describedby="measurement-ageHours-desc"
      label="Age at measurement"
      min={0}
      max={168}
      step={0.5}
      required
      bind:value={m.ageHours}
    />
  </Field>

  <Field
    label="Total serum bilirubin (µmol/L)"
    description="Measured TSB in micromoles per litre. The nomogram y-axis."
    required
    inputId="measurement-totalSerumBilirubinUmolL"
  >
    <NumberInput
      id="measurement-totalSerumBilirubinUmolL"
      aria-describedby="measurement-totalSerumBilirubinUmolL-desc"
      label="Total serum bilirubin"
      min={0}
      max={800}
      step={1}
      required
      bind:value={m.totalSerumBilirubinUmolL}
    />
  </Field>

  <Field label="Measurement method" required inputId="measurement-measurementMethod">
    <Select
      id="measurement-measurementMethod"
      label="Measurement method"
      required
      bind:value={m.measurementMethod}
    >
      <option value="">— Select —</option>
      <option value="serum">Serum bilirubin (SBR)</option>
      <option value="transcutaneous">Transcutaneous (TcB)</option>
    </Select>
  </Field>

  <Field label="Live risk zone and thresholds">
    <div class="space-y-2">
      <span
        class="inline-block rounded-full border px-3 py-1 text-sm font-bold {riskZoneColor(
          grade.riskZone
        )}"
      >
        {riskZoneText(grade)}
      </span>
      {#if grade.missingItems.length > 0}
        <p class="text-sm text-base-content/80">Still needed: {grade.missingItems.join(', ')}.</p>
      {/if}
      <ul class="text-sm text-base-content/80">
        <li>
          Phototherapy threshold:
          <strong>{thresholdText(grade.phototherapyThreshold, grade.provisional)}</strong> — TSB
          <strong class={grade.abovePhototherapy ? 'text-error' : ''}>
            {thresholdStatus(grade.abovePhototherapy).toLowerCase()}
          </strong>
        </li>
        <li>
          Exchange threshold:
          <strong>{thresholdText(grade.exchangeThreshold, grade.provisional)}</strong> — TSB
          <strong class={grade.aboveExchange ? 'text-error' : ''}>
            {thresholdStatus(grade.aboveExchange).toLowerCase()}
          </strong>
        </li>
      </ul>
    </div>
  </Field>
</Fieldset>
