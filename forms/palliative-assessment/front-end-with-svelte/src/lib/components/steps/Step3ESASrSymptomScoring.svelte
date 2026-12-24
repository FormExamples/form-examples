<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { gradeESAS } from '#lib/engine/esas-grader.js';
  import { ESAS_ITEMS, esasTotalText, severityBandLabel } from '#lib/engine/utils.js';
  import type { ESASSymptomKey } from '#lib/engine/types.js';

  const s = assessment.data.esasrSymptoms;

  const live = $derived(gradeESAS(assessment.data));
</script>

<Fieldset legend="ESAS-r Symptom Scoring">
  <p class="hint">
    Rate each symptom over the last 24 hours from 0 (none) to 10 (worst possible). Leave a symptom
    blank if it was not assessed; the total then stays incomplete. "Other symptom" is not part of
    the total.
  </p>

  {#each ESAS_ITEMS as item (item.key)}
    <Field
      label={item.label}
      description={`0 = ${item.lowPole} · 10 = ${item.highPole}`}
      inputId={`esas-${item.key}`}
    >
      <NumberInput
        id={`esas-${item.key}`}
        label={item.label}
        min={0}
        max={10}
        step={1}
        bind:value={s[item.key as ESASSymptomKey]}
      />
    </Field>
  {/each}

  <Field
    label="Other symptom label"
    description="Name the 'Other' symptom, e.g. constipation, sleep, itch"
    inputId="otherLabel"
  >
    <TextInput
      id="otherLabel"
      aria-describedby="otherLabel-desc"
      label="Other symptom label"
      bind:value={s.otherLabel}
    />
  </Field>

  <Field label="Symptom notes" inputId="symptomNotes">
    <TextAreaInput
      autoResize
      id="symptomNotes"
      label="Symptom notes"
      rows={2}
      bind:value={s.symptomNotes}
    />
  </Field>

  <div class="esas-total">
    ESAS-r running total: <strong>{esasTotalText(live.esasTotal, live.partialTotal)}</strong>
    <span class="esas-band">({severityBandLabel(live.severityBand, live.provisional)})</span>
  </div>
</Fieldset>

<style>
  .esas-total {
    margin-top: 0.5rem;
    font-size: 0.95rem;
  }
  .esas-band {
    color: var(--color-muted);
  }
</style>
