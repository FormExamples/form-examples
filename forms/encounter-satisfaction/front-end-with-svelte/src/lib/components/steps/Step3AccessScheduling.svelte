<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import {
    satisfactionQuestions,
    likertResponseOptions
  } from '#lib/engine/satisfaction-questions.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import type { LikertScore } from '#lib/engine/types.js';

  const section = assessment.data.accessScheduling;
  const questions = satisfactionQuestions.filter((q) => q.domain === 'Access & Scheduling');

  function setScore(field: string, value: number) {
    (section as Record<string, LikertScore | null>)[field] = value as LikertScore;
  }
</script>

<Fieldset legend="Access &amp; Scheduling">
  <p class="hint">Rate your satisfaction with appointment access and wait times.</p>

  {#each questions as question, i (question.id)}
    <Field label={`${i + 1}. ${question.text}`}>
      <RadioGroup label={question.text}>
        {#each likertResponseOptions as opt (opt.value)}
          <label>
            <input
              type="radio"
              class="radio-input"
              name={`ess-${question.id}`}
              value={opt.value}
              checked={(section as Record<string, LikertScore | null>)[question.field] ===
                opt.value}
              onchange={() => setScore(question.field, opt.value)}
            />
            {opt.label}
          </label>
        {/each}
      </RadioGroup>
    </Field>
  {/each}
</Fieldset>
