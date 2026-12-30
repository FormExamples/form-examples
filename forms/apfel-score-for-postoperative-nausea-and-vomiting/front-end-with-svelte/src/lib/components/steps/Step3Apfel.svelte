<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.apfel;
</script>

<Fieldset legend="Step 3 of 4 — Apfel PONV risk factors (each +1)">
  <p class="hint">Record all four simplified Apfel adult PONV predictors.</p>

  <Field label="Female sex?">
    <RadioGroup label="Female sex?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="apfel-femaleSex"
          value="no"
          bind:group={s.femaleSex}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="apfel-femaleSex"
          value="yes"
          bind:group={s.femaleSex}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Non-smoker?">
    <RadioGroup label="Non-smoker?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="apfel-nonSmoker"
          value="no"
          bind:group={s.nonSmoker}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="apfel-nonSmoker"
          value="yes"
          bind:group={s.nonSmoker}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="History of PONV or motion sickness?">
    <RadioGroup label="History of PONV or motion sickness?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="apfel-historyPonvOrMotionSickness"
          value="no"
          bind:group={s.historyPonvOrMotionSickness}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="apfel-historyPonvOrMotionSickness"
          value="yes"
          bind:group={s.historyPonvOrMotionSickness}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Postoperative opioids anticipated?">
    <RadioGroup label="Postoperative opioids anticipated?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="apfel-postopOpioidsExpected"
          value="no"
          bind:group={s.postopOpioidsExpected}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="apfel-postopOpioidsExpected"
          value="yes"
          bind:group={s.postopOpioidsExpected}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
