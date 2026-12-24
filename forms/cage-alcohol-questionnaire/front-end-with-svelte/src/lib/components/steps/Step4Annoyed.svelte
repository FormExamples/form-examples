<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateCageGrade } from '#lib/engine/cage-grader.js';
  import { pointColor, pointDisplay } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const c = assessment.data.criteria;
  const point = $derived(calculateCageGrade(assessment.data).annoyedPoint);
  const yesNo = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' }
  ];
</script>

<Fieldset legend="Step 4 of 7 — Annoyed (A)">
  <p class="hint">
    Criterion A — scores 1 point for a "yes". A lifetime question about the person's drinking.
  </p>

  <Field label="Have people annoyed you by criticising your drinking?">
    <RadioGroup label="Have people annoyed you by criticising your drinking?">
      {#each yesNo as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="criteria-annoyed"
            value={opt.value}
            bind:group={c.annoyed}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  <Field label="Criterion A point">
    <span class="inline-block rounded-full border px-3 py-1 text-sm font-bold {pointColor(point)}">
      {pointDisplay(point)}
    </span>
  </Field>
</Fieldset>
