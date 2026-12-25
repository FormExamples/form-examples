<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { aq10Questions, aq10ResponseOptions } from '#lib/engine/aq10-rules.js';
  import { aq10ScoreFromResponse } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const questionKeys = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10'] as const;

  // The answers are kept with the scores, so a restored draft shows them.
  function handleResponse(
    key: (typeof questionKeys)[number],
    questionNumber: number,
    response: string
  ) {
    const q = assessment.data.aq10Questionnaire;
    q.rawResponses = { ...q.rawResponses, [key]: response };
    q[key] = aq10ScoreFromResponse(questionNumber, response);
  }
</script>

<Fieldset legend="AQ-10 Questionnaire">
  <p class="hint">
    Autism Spectrum Quotient-10 — indicate how strongly you agree or disagree with each statement.
  </p>

  {#each aq10Questions as question, i (question.questionNumber)}
    <Field label={`${i + 1}. ${question.text}`} description={`Domain: ${question.domain}`}>
      <RadioGroup label={`AQ-10 Q${i + 1}`}>
        {#each aq10ResponseOptions as opt (opt.value)}
          <label>
            <input
              type="radio"
              class="radio-input"
              name={`aq10-q${i + 1}`}
              value={opt.value}
              checked={assessment.data.aq10Questionnaire.rawResponses?.[questionKeys[i]] ===
                opt.value}
              onchange={() => handleResponse(questionKeys[i], question.questionNumber, opt.value)}
            />
            {opt.label}
          </label>
        {/each}
      </RadioGroup>
    </Field>
  {/each}
</Fieldset>
