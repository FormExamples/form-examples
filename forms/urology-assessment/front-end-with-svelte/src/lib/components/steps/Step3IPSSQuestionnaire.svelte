<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import {
    ipssNocturiaOptions,
    ipssQuestions,
    ipssResponseOptions
  } from '#lib/engine/ipss-rules.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import type { IPSSScore } from '#lib/engine/types.js';

  const q = assessment.data.ipssQuestionnaire;

  const questionKeys = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'] as const;

  function setScore(key: (typeof questionKeys)[number], value: number) {
    assessment.data.ipssQuestionnaire[key] = value as IPSSScore;
  }
</script>

<Fieldset
  title="IPSS Questionnaire"
  description="International Prostate Symptom Score - rate your urinary symptoms over the past month"
>
  {#each ipssQuestions as question, i (i)}
    <div class="mb-6 border-b border-base-300 pb-4 last:border-0 last:pb-0">
      <p class="mb-3 text-sm font-medium text-base-content/70">
        <span class="mr-1 text-primary font-bold">{i + 1}.</span>
        {question.text}
      </p>
      <p class="mb-2 text-xs text-base-content/60">Domain: {question.domain}</p>
      <div class="flex flex-wrap gap-2">
        {#each questionKeys[i] === 'q7' ? ipssNocturiaOptions : ipssResponseOptions as opt (opt.value)}
          <label
            class="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors
							{q[questionKeys[i]] === opt.value
              ? 'border-primary bg-primary/10 font-medium'
              : 'border-base-300 bg-base-100 hover:bg-base-200'}"
          >
            <input
              type="radio"
              name="ipss-q{i + 1}"
              value={opt.value}
              checked={q[questionKeys[i]] === opt.value}
              onchange={() => setScore(questionKeys[i], opt.value)}
              class="text-primary accent-primary"
            />
            {opt.label}
          </label>
        {/each}
      </div>
    </div>
  {/each}
</Fieldset>
