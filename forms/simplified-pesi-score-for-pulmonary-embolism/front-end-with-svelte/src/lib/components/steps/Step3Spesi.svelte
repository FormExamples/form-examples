<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.spesi;
</script>

<Fieldset legend="Step 3 of 4 — sPESI criteria (each +1 point)">
  <p class="hint">
    Score each of the six prognostic criteria for confirmed acute pulmonary embolism.
  </p>

  <Field label="Age &gt; 80 years?">
    <RadioGroup label="Age &gt; 80 years?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-ageOver80"
          value="no"
          bind:group={s.ageOver80}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-ageOver80"
          value="yes"
          bind:group={s.ageOver80}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="History of cancer?">
    <RadioGroup label="History of cancer?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-historyOfCancer"
          value="no"
          bind:group={s.historyOfCancer}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-historyOfCancer"
          value="yes"
          bind:group={s.historyOfCancer}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="History of chronic heart failure or chronic pulmonary disease?">
    <RadioGroup label="History of chronic heart failure or chronic pulmonary disease?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-chronicCardiopulmonaryDisease"
          value="no"
          bind:group={s.chronicCardiopulmonaryDisease}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-chronicCardiopulmonaryDisease"
          value="yes"
          bind:group={s.chronicCardiopulmonaryDisease}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Heart rate &gt;= 110 beats/min?">
    <RadioGroup label="Heart rate &gt;= 110 beats/min?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-heartRate110OrMore"
          value="no"
          bind:group={s.heartRate110OrMore}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-heartRate110OrMore"
          value="yes"
          bind:group={s.heartRate110OrMore}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Systolic blood pressure &lt; 100 mmHg?">
    <RadioGroup label="Systolic blood pressure &lt; 100 mmHg?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-systolicBpUnder100"
          value="no"
          bind:group={s.systolicBpUnder100}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-systolicBpUnder100"
          value="yes"
          bind:group={s.systolicBpUnder100}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Arterial oxygen saturation (SpO2) &lt; 90%?">
    <RadioGroup label="Arterial oxygen saturation (SpO2) &lt; 90%?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-spo2Under90"
          value="no"
          bind:group={s.spo2Under90}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="spesi-spo2Under90"
          value="yes"
          bind:group={s.spo2Under90}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
