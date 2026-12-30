<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.gout;
</script>

<Fieldset legend="Step 3 of 4 — Janssens acute gout criteria (0–13)">
  <p class="hint">Record all seven weighted clinical and biochemical criteria.</p>

  <Field label="Male sex">
    <RadioGroup label="Male sex">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-maleSex"
          value="no"
          bind:group={s.maleSex}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-maleSex"
          value="yes"
          bind:group={s.maleSex}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Previous patient-reported arthritis attack">
    <RadioGroup label="Previous patient-reported arthritis attack">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-previousAttack"
          value="no"
          bind:group={s.previousAttack}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-previousAttack"
          value="yes"
          bind:group={s.previousAttack}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Symptom onset reaching peak within 1 day">
    <RadioGroup label="Symptom onset reaching peak within 1 day">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-onsetWithin1Day"
          value="no"
          bind:group={s.onsetWithin1Day}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-onsetWithin1Day"
          value="yes"
          bind:group={s.onsetWithin1Day}
        />
        Yes (+0.5)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Joint erythema / redness">
    <RadioGroup label="Joint erythema / redness">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-jointRedness"
          value="no"
          bind:group={s.jointRedness}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-jointRedness"
          value="yes"
          bind:group={s.jointRedness}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="First metatarsophalangeal (1st MTP / podagra) joint involvement">
    <RadioGroup label="First metatarsophalangeal (1st MTP / podagra) joint involvement">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-firstMtpJoint"
          value="no"
          bind:group={s.firstMtpJoint}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-firstMtpJoint"
          value="yes"
          bind:group={s.firstMtpJoint}
        />
        Yes (+2.5)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Hypertension or &gt;= 1 cardiovascular disease">
    <RadioGroup label="Hypertension or &gt;= 1 cardiovascular disease">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-hypertensionOrCvd"
          value="no"
          bind:group={s.hypertensionOrCvd}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-hypertensionOrCvd"
          value="yes"
          bind:group={s.hypertensionOrCvd}
        />
        Yes (+1.5)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Serum uric acid &gt; 0.35 mmol/L (&gt; 5.88 mg/dL)">
    <RadioGroup label="Serum uric acid &gt; 0.35 mmol/L (&gt; 5.88 mg/dL)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-uricAcidHigh"
          value="no"
          bind:group={s.uricAcidHigh}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gout-uricAcidHigh"
          value="yes"
          bind:group={s.uricAcidHigh}
        />
        Yes (+3.5)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
