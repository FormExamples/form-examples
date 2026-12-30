<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.bisap;
</script>

<Fieldset legend="Step 3 of 4 — BISAP criteria (within first 24h)">
  <p class="hint">Each criterion present within the first 24 hours scores +1 point.</p>

  <Field label="B — Blood urea nitrogen &gt; 25 mg/dL (serum urea &gt; 8.9 mmol/L)?">
    <RadioGroup label="B — Blood urea nitrogen &gt; 25 mg/dL (serum urea &gt; 8.9 mmol/L)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-bunElevated"
          value="no"
          bind:group={s.bunElevated}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-bunElevated"
          value="yes"
          bind:group={s.bunElevated}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="I — Impaired mental status (GCS &lt; 15, disorientation, lethargy, or coma)?">
    <RadioGroup
      label="I — Impaired mental status (GCS &lt; 15, disorientation, lethargy, or coma)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-impairedMentalStatus"
          value="no"
          bind:group={s.impairedMentalStatus}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-impairedMentalStatus"
          value="yes"
          bind:group={s.impairedMentalStatus}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="S — SIRS &gt;= 2 criteria (Temp &lt;36/&gt;38 C, HR &gt;90, RR &gt;20/PaCO2 &lt;32, WBC &lt;4/&gt;12)?"
  >
    <RadioGroup
      label="S — SIRS &gt;= 2 criteria (Temp &lt;36/&gt;38 C, HR &gt;90, RR &gt;20/PaCO2 &lt;32, WBC &lt;4/&gt;12)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-sirsCriteriaMet"
          value="no"
          bind:group={s.sirsCriteriaMet}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-sirsCriteriaMet"
          value="yes"
          bind:group={s.sirsCriteriaMet}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="A — Age &gt; 60 years?">
    <RadioGroup label="A — Age &gt; 60 years?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-ageOver60"
          value="no"
          bind:group={s.ageOver60}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-ageOver60"
          value="yes"
          bind:group={s.ageOver60}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="P — Pleural effusion present on imaging?">
    <RadioGroup label="P — Pleural effusion present on imaging?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-pleuralEffusion"
          value="no"
          bind:group={s.pleuralEffusion}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bisap-pleuralEffusion"
          value="yes"
          bind:group={s.pleuralEffusion}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
