<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.medical;
</script>

<Fieldset legend="Step 3 of 5 — Serious health condition categories (29 CFR 825.114–115)">
  <p class="hint">Indicate which statutory FMLA serious health condition criteria apply.</p>

  <Field label="Inpatient care (overnight stay in hospital, hospice, or residential medical care)?">
    <RadioGroup
      label="Inpatient care (overnight stay in hospital, hospice, or residential medical care)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-inpatientCare"
          value="no"
          bind:group={s.inpatientCare}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-inpatientCare"
          value="yes"
          bind:group={s.inpatientCare}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Incapacity &gt;3 consecutive full calendar days plus continuing treatment?">
    <RadioGroup label="Incapacity &gt;3 consecutive full calendar days plus continuing treatment?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-incapacityPlusTreatment"
          value="no"
          bind:group={s.incapacityPlusTreatment}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-incapacityPlusTreatment"
          value="yes"
          bind:group={s.incapacityPlusTreatment}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Pregnancy or prenatal care?">
    <RadioGroup label="Pregnancy or prenatal care?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-pregnancyOrPrenatal"
          value="no"
          bind:group={s.pregnancyOrPrenatal}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-pregnancyOrPrenatal"
          value="yes"
          bind:group={s.pregnancyOrPrenatal}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Chronic condition (&gt;=2 visits/year, periodic incapacity)?">
    <RadioGroup label="Chronic condition (&gt;=2 visits/year, periodic incapacity)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-chronicCondition"
          value="no"
          bind:group={s.chronicCondition}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-chronicCondition"
          value="yes"
          bind:group={s.chronicCondition}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Permanent/long-term condition or multiple restorative treatments?">
    <RadioGroup label="Permanent/long-term condition or multiple restorative treatments?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-permanentOrMultipleTreatments"
          value="no"
          bind:group={s.permanentOrMultipleTreatments}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="medical-permanentOrMultipleTreatments"
          value="yes"
          bind:group={s.permanentOrMultipleTreatments}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
