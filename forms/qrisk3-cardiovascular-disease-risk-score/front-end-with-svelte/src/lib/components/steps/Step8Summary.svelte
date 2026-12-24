<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateQrisk3Grade } from '#lib/engine/qrisk3-grader.js';
  import {
    inputStatusLabel,
    inputStatusColor,
    nextStepText,
    QRISK3_URL
  } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Badge from '#lib/components/ui/Badge.svelte';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const n = assessment.data.note;
  const grade = $derived(calculateQrisk3Grade(assessment.data));
</script>

<Fieldset legend="Step 8 of 8 — Summary and result">
  <p class="hint">
    Whether the QRISK3 inputs are complete, and a free-text clinical note. This form does not
    calculate the QRISK3 percentage: use the calculator at
    <a class="underline" href={QRISK3_URL}>{QRISK3_URL}</a>.
  </p>

  <Field label="QRISK3 inputs">
    <Badge
      label={inputStatusLabel(grade.inputStatus)}
      colorClass={inputStatusColor(grade.inputStatus)}
    />
    <span class="text-sm text-base-content/70">{nextStepText(grade)}</span>
  </Field>

  <Field label="Clinical note" inputId="note-clinicalNote">
    <TextAreaInput
      autoResize
      id="note-clinicalNote"
      label="Clinical note"
      rows={4}
      placeholder="Free-text clinical note: QRISK3 result from qrisk.org, context, and decisions."
      bind:value={n.clinicalNote}
    />
  </Field>
</Fieldset>
