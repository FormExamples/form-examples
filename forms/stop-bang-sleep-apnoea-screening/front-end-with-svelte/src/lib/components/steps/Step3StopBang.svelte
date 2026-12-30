<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.sb;
</script>

<Fieldset legend="Step 3 of 4 — STOP-BANG 8-item screen">
  <p class="hint">Answer Yes or No for all eight STOP-BANG indicators.</p>

  <Field label="S — Loud snoring (louder than talking or heard through closed doors)">
    <RadioGroup label="S — Loud snoring (louder than talking or heard through closed doors)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-snoring"
          value="no"
          bind:group={s.snoring}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-snoring"
          value="yes"
          bind:group={s.snoring}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="T — Often feel tired, fatigued, or sleepy during daytime">
    <RadioGroup label="T — Often feel tired, fatigued, or sleepy during daytime">
      <label>
        <input type="radio" class="radio-input" name="sb-tired" value="no" bind:group={s.tired} />
        No (0)
      </label>
      <label>
        <input type="radio" class="radio-input" name="sb-tired" value="yes" bind:group={s.tired} />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="O — Anyone observed you stop breathing or choking/gasping during sleep">
    <RadioGroup label="O — Anyone observed you stop breathing or choking/gasping during sleep">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-observedApnoea"
          value="no"
          bind:group={s.observedApnoea}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-observedApnoea"
          value="yes"
          bind:group={s.observedApnoea}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="P — Treated or being treated for high blood pressure">
    <RadioGroup label="P — Treated or being treated for high blood pressure">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-bloodPressure"
          value="no"
          bind:group={s.bloodPressure}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-bloodPressure"
          value="yes"
          bind:group={s.bloodPressure}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="B — BMI more than 35 kg/m²">
    <RadioGroup label="B — BMI more than 35 kg/m²">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-bmiOver35"
          value="no"
          bind:group={s.bmiOver35}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-bmiOver35"
          value="yes"
          bind:group={s.bmiOver35}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="A — Age older than 50 years">
    <RadioGroup label="A — Age older than 50 years">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-ageOver50"
          value="no"
          bind:group={s.ageOver50}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-ageOver50"
          value="yes"
          bind:group={s.ageOver50}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="N — Neck circumference &gt; 40 cm (16 inches)">
    <RadioGroup label="N — Neck circumference &gt; 40 cm (16 inches)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-neckOver40"
          value="no"
          bind:group={s.neckOver40}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-neckOver40"
          value="yes"
          bind:group={s.neckOver40}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="G — Male sex">
    <RadioGroup label="G — Male sex">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-maleGender"
          value="no"
          bind:group={s.maleGender}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sb-maleGender"
          value="yes"
          bind:group={s.maleGender}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
