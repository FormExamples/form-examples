<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.abcd2;
</script>

<Fieldset legend="Step 3 of 4 — ABCD2 criteria">
  <p class="hint">Score all five ABCD2 elements (total 0–7).</p>

  <Field label="A — Age &gt;= 60 years?">
    <RadioGroup label="A — Age &gt;= 60 years?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-age60OrOlder"
          value="no"
          bind:group={s.age60OrOlder}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-age60OrOlder"
          value="yes"
          bind:group={s.age60OrOlder}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="B — Initial blood pressure &gt;= 140/90 mmHg?">
    <RadioGroup label="B — Initial blood pressure &gt;= 140/90 mmHg?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-bpElevated"
          value="no"
          bind:group={s.bpElevated}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-bpElevated"
          value="yes"
          bind:group={s.bpElevated}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="C — Clinical features">
    <RadioGroup label="C — Clinical features">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-clinicalFeatures"
          value="other-symptoms"
          bind:group={s.clinicalFeatures}
        />
        Other symptoms without weakness/speech impairment (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-clinicalFeatures"
          value="speech-without-weakness"
          bind:group={s.clinicalFeatures}
        />
        Speech disturbance without weakness (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-clinicalFeatures"
          value="unilateral-weakness"
          bind:group={s.clinicalFeatures}
        />
        Unilateral weakness (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="D — Duration of TIA symptoms">
    <RadioGroup label="D — Duration of TIA symptoms">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-symptomDuration"
          value="under-10-min"
          bind:group={s.symptomDuration}
        />
        &lt; 10 minutes (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-symptomDuration"
          value="10-to-59-min"
          bind:group={s.symptomDuration}
        />
        10–59 minutes (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-symptomDuration"
          value="60-min-or-more"
          bind:group={s.symptomDuration}
        />
        &gt;= 60 minutes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="D — Diabetes mellitus?">
    <RadioGroup label="D — Diabetes mellitus?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-diabetesPresent"
          value="no"
          bind:group={s.diabetesPresent}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="abcd2-diabetesPresent"
          value="yes"
          bind:group={s.diabetesPresent}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
