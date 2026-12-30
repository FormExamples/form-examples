<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.lab;
</script>

<Fieldset legend="Step 3 of 4 — LRINEC laboratory &amp; clinical indicators">
  <p class="hint">
    A low LRINEC score NEVER rules out necrotizing fasciitis if clinical red flags are present.
  </p>

  <Field label="C-Reactive Protein (CRP)">
    <RadioGroup label="C-Reactive Protein (CRP)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-crpLevel"
          value="under-150"
          bind:group={s.crpLevel}
        />
        &lt; 150 mg/L (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-crpLevel"
          value="150-or-more"
          bind:group={s.crpLevel}
        />
        &gt;= 150 mg/L (+4)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Total WBC (×10⁹/L)">
    <RadioGroup label="Total WBC (×10⁹/L)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-wbcLevel"
          value="under-15"
          bind:group={s.wbcLevel}
        />
        &lt; 15 (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-wbcLevel"
          value="15-to-25"
          bind:group={s.wbcLevel}
        />
        15–25 (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-wbcLevel"
          value="over-25"
          bind:group={s.wbcLevel}
        />
        &gt; 25 (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Haemoglobin (g/dL)">
    <RadioGroup label="Haemoglobin (g/dL)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-hbLevel"
          value="over-13-5"
          bind:group={s.hbLevel}
        />
        &gt; 13.5 (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-hbLevel"
          value="11-to-13-5"
          bind:group={s.hbLevel}
        />
        11.0–13.5 (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-hbLevel"
          value="under-11"
          bind:group={s.hbLevel}
        />
        &lt; 11.0 (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Serum Sodium (mmol/L)">
    <RadioGroup label="Serum Sodium (mmol/L)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-sodiumLevel"
          value="135-or-more"
          bind:group={s.sodiumLevel}
        />
        &gt;= 135 (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-sodiumLevel"
          value="under-135"
          bind:group={s.sodiumLevel}
        />
        &lt; 135 (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Serum Creatinine">
    <RadioGroup label="Serum Creatinine">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-creatinineLevel"
          value="141-or-less"
          bind:group={s.creatinineLevel}
        />
        &lt;= 141 µmol/L / 1.6 mg/dL (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-creatinineLevel"
          value="over-141"
          bind:group={s.creatinineLevel}
        />
        &gt; 141 µmol/L / 1.6 mg/dL (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Serum Glucose">
    <RadioGroup label="Serum Glucose">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-glucoseLevel"
          value="10-or-less"
          bind:group={s.glucoseLevel}
        />
        &lt;= 10 mmol/L / 180 mg/dL (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-glucoseLevel"
          value="over-10"
          bind:group={s.glucoseLevel}
        />
        &gt; 10 mmol/L / 180 mg/dL (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Clinical red flag: pain out of proportion, crepitus, bullae, or shock?">
    <RadioGroup label="Clinical red flag: pain out of proportion, crepitus, bullae, or shock?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-painOutOfProportion"
          value="no"
          bind:group={s.painOutOfProportion}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lab-painOutOfProportion"
          value="yes"
          bind:group={s.painOutOfProportion}
        />
        Yes — emergency clinical override
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
