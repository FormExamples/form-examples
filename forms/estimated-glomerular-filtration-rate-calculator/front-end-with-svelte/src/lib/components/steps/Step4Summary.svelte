<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateEgfr } from '#lib/engine/egfr-grader.js';
  import { stageColor, stageLabel, formatEgfr } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const n = assessment.data.note;
  const grade = $derived(calculateEgfr(assessment.data));
</script>

<Fieldset legend="Step 4 of 4 — Summary and result">
  <p class="hint">
    Live eGFR, CKD G-stage, and a free-text clinical note. Submit to generate the full report.
  </p>

  <Field label="Live eGFR">
    <span class="inline-flex items-center gap-3">
      <strong class="text-lg text-base-content">{formatEgfr(grade.egfrRaw)}</strong>
      <span
        class="inline-block rounded-full border px-3 py-1 text-sm font-bold {stageColor(
          grade.egfrStage
        )}"
      >
        {stageLabel(grade.egfrStage)}
      </span>
    </span>
  </Field>

  <Field label="Clinical note" inputId="note-clinicalNote">
    <TextAreaInput
      autoResize
      id="note-clinicalNote"
      label="Clinical note"
      rows={4}
      placeholder="Free-text clinical note: context, decisions, and any escalation already actioned."
      bind:value={n.clinicalNote}
    />
  </Field>
</Fieldset>
