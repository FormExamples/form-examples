<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.rcri;
</script>

<Fieldset legend="Step 3 of 4 — Six RCRI risk predictors">
  <p class="hint">Select Yes or No for each preoperative Lee RCRI predictor (1 point each).</p>

  <Field label="High-risk surgery (intraperitoneal, intrathoracic, or suprainguinal vascular)">
    <RadioGroup
      label="High-risk surgery (intraperitoneal, intrathoracic, or suprainguinal vascular)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-highRiskSurgery"
          value="no"
          bind:group={s.highRiskSurgery}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-highRiskSurgery"
          value="yes"
          bind:group={s.highRiskSurgery}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="History of ischaemic heart disease (MI, positive stress test, angina, nitrates, or Q waves)"
  >
    <RadioGroup
      label="History of ischaemic heart disease (MI, positive stress test, angina, nitrates, or Q waves)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-ischaemicHeartDisease"
          value="no"
          bind:group={s.ischaemicHeartDisease}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-ischaemicHeartDisease"
          value="yes"
          bind:group={s.ischaemicHeartDisease}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="History of congestive heart failure">
    <RadioGroup label="History of congestive heart failure">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-heartFailure"
          value="no"
          bind:group={s.heartFailure}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-heartFailure"
          value="yes"
          bind:group={s.heartFailure}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="History of cerebrovascular disease (stroke or TIA)">
    <RadioGroup label="History of cerebrovascular disease (stroke or TIA)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-cerebrovascularDisease"
          value="no"
          bind:group={s.cerebrovascularDisease}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-cerebrovascularDisease"
          value="yes"
          bind:group={s.cerebrovascularDisease}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Preoperative insulin treatment for diabetes mellitus">
    <RadioGroup label="Preoperative insulin treatment for diabetes mellitus">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-insulinTherapy"
          value="no"
          bind:group={s.insulinTherapy}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-insulinTherapy"
          value="yes"
          bind:group={s.insulinTherapy}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Preoperative serum creatinine &gt; 2.0 mg/dL (&gt; 177 µmol/L)">
    <RadioGroup label="Preoperative serum creatinine &gt; 2.0 mg/dL (&gt; 177 µmol/L)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-creatinineOver2"
          value="no"
          bind:group={s.creatinineOver2}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rcri-creatinineOver2"
          value="yes"
          bind:group={s.creatinineOver2}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
