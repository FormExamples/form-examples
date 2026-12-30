<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.findrisc;
</script>

<Fieldset legend="Step 3 of 4 — FINDRISC 8 risk questions (0–26)">
  <p class="hint">Complete all eight FINDRISC items.</p>

  <Field label="1. Age">
    <RadioGroup label="1. Age">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-ageBand"
          value="under-45"
          bind:group={s.ageBand}
        />
        &lt; 45 years (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-ageBand"
          value="45-54"
          bind:group={s.ageBand}
        />
        45–54 years (+2)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-ageBand"
          value="55-64"
          bind:group={s.ageBand}
        />
        55–64 years (+3)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-ageBand"
          value="over-64"
          bind:group={s.ageBand}
        />
        &gt; 64 years (+4)
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Body Mass Index (BMI)">
    <RadioGroup label="2. Body Mass Index (BMI)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-bmiBand"
          value="under-25"
          bind:group={s.bmiBand}
        />
        &lt; 25 kg/m² (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-bmiBand"
          value="25-30"
          bind:group={s.bmiBand}
        />
        25–30 kg/m² (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-bmiBand"
          value="over-30"
          bind:group={s.bmiBand}
        />
        &gt; 30 kg/m² (+3)
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. Waist circumference">
    <RadioGroup label="3. Waist circumference">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-waistBand"
          value="low"
          bind:group={s.waistBand}
        />
        Men &lt;94 cm / Women &lt;80 cm (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-waistBand"
          value="moderate"
          bind:group={s.waistBand}
        />
        Men 94–102 cm / Women 80–88 cm (+3)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-waistBand"
          value="high"
          bind:group={s.waistBand}
        />
        Men &gt;102 cm / Women &gt;88 cm (+4)
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. Usually at least 30 minutes of physical activity daily?">
    <RadioGroup label="4. Usually at least 30 minutes of physical activity daily?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-dailyActivity30Min"
          value="yes"
          bind:group={s.dailyActivity30Min}
        />
        Yes (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-dailyActivity30Min"
          value="no"
          bind:group={s.dailyActivity30Min}
        />
        No (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="5. How often do you eat vegetables, fruit, or berries?">
    <RadioGroup label="5. How often do you eat vegetables, fruit, or berries?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-dailyFruitVeg"
          value="every-day"
          bind:group={s.dailyFruitVeg}
        />
        Every day (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-dailyFruitVeg"
          value="not-every-day"
          bind:group={s.dailyFruitVeg}
        />
        Not every day (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="6. Have you ever taken medication for high blood pressure regularly?">
    <RadioGroup label="6. Have you ever taken medication for high blood pressure regularly?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-antihypertensiveMeds"
          value="no"
          bind:group={s.antihypertensiveMeds}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-antihypertensiveMeds"
          value="yes"
          bind:group={s.antihypertensiveMeds}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="7. Have you ever been found to have high blood glucose (e.g. health exam, illness, or pregnancy)?"
  >
    <RadioGroup
      label="7. Have you ever been found to have high blood glucose (e.g. health exam, illness, or pregnancy)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-historyHighGlucose"
          value="no"
          bind:group={s.historyHighGlucose}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-historyHighGlucose"
          value="yes"
          bind:group={s.historyHighGlucose}
        />
        Yes (+5)
      </label>
    </RadioGroup>
  </Field>

  <Field label="8. Have any family members been diagnosed with diabetes?">
    <RadioGroup label="8. Have any family members been diagnosed with diabetes?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-familyHistoryDiabetes"
          value="no"
          bind:group={s.familyHistoryDiabetes}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-familyHistoryDiabetes"
          value="second-degree"
          bind:group={s.familyHistoryDiabetes}
        />
        Yes: grandparent, aunt, uncle, or first cousin (+3)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="findrisc-familyHistoryDiabetes"
          value="first-degree"
          bind:group={s.familyHistoryDiabetes}
        />
        Yes: parent, sibling, or own child (+5)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
