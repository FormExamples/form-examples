<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { clinicalCriteria } from '#lib/engine/rules.js';
  import { gradeOET } from '#lib/engine/oet-grader.js';
  import { gradeLabel, gradeText, scoreText } from '#lib/engine/utils.js';
  import { gradeColor } from '#lib/config/grade-color.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const d = assessment.data.clinicalIndicators;
  const grading = $derived(gradeOET(assessment.data));
</script>

<Fieldset legend="Clinical communication indicators">
  <p class="hint">
    Rate each indicator from 0 to 3 over both role-plays. 0 is not demonstrated; 1 partial; 2
    satisfactory; 3 a high standard.
  </p>
  {#each clinicalCriteria() as c (c.id)}
    <Field label={c.label} description={c.description}>
      <RadioGroup label="{c.label}, 0 to 3">
        {#each c.anchors as a (a.value)}
          <label title={a.description}>
            <input
              type="radio"
              class="radio-input"
              name="clinicalIndicators-{c.dataField}"
              value={a.value}
              bind:group={d[c.dataField]}
            />
            {a.label}
          </label>
        {/each}
      </RadioGroup>
    </Field>
  {/each}
  <Field label="Overall examiner notes" inputId="clinicalIndicators-examinerNotes">
    <TextAreaInput
      autoResize
      id="clinicalIndicators-examinerNotes"
      label="Overall examiner notes"
      rows={4}
      bind:value={d.examinerNotes}
    />
  </Field>
  <p class="subtotal">Clinical total: <strong>{scoreText(grading.clinicalTotal, 15)}</strong></p>
</Fieldset>

<div class="grade-preview rounded-xl border-2 p-4 text-center {gradeColor(grading.grade)}">
  <div class="text-sm font-medium opacity-80">Result so far (updates as you rate)</div>
  <div class="mt-1 text-2xl font-bold">{gradeText(grading)}</div>
  <div class="mt-1 text-sm">{gradeLabel(grading.grade)}</div>
</div>

<style>
  .subtotal {
    margin-top: 1rem;
    font-size: 0.95rem;
  }
  .grade-preview {
    margin-top: 1.5rem;
  }
</style>
