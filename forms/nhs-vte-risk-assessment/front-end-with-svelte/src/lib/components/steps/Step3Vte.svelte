<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.vte;
</script>

<Fieldset legend="Step 3 of 4 — Thrombosis vs bleeding risk balance">
  <p class="hint">Complete within 14 hours of hospital admission and reassess at 24 hours.</p>

  <Field label="Significantly reduced mobility relative to normal state (expected &gt;= 3 days)?">
    <RadioGroup
      label="Significantly reduced mobility relative to normal state (expected &gt;= 3 days)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-reducedMobility"
          value="no"
          bind:group={s.reducedMobility}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-reducedMobility"
          value="yes"
          bind:group={s.reducedMobility}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Surgery (&gt; 90 min, or &gt; 60 min pelvic/lower limb) or acute trauma?">
    <RadioGroup label="Surgery (&gt; 90 min, or &gt; 60 min pelvic/lower limb) or acute trauma?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-majorSurgeryOrTrauma"
          value="no"
          bind:group={s.majorSurgeryOrTrauma}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-majorSurgeryOrTrauma"
          value="yes"
          bind:group={s.majorSurgeryOrTrauma}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Patient-related VTE risk (active cancer, age &gt;60, ICU, dehydration, BMI &gt;30, prior VTE, thrombophilia)?"
  >
    <RadioGroup
      label="Patient-related VTE risk (active cancer, age &gt;60, ICU, dehydration, BMI &gt;30, prior VTE, thrombophilia)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-patientVteRiskFactors"
          value="no"
          bind:group={s.patientVteRiskFactors}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-patientVteRiskFactors"
          value="yes"
          bind:group={s.patientVteRiskFactors}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Active bleeding, acquired bleeding disorder, platelets &lt; 75, or already on full anticoagulation?"
  >
    <RadioGroup
      label="Active bleeding, acquired bleeding disorder, platelets &lt; 75, or already on full anticoagulation?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-activeBleedingOrCoagulopathy"
          value="no"
          bind:group={s.activeBleedingOrCoagulopathy}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-activeBleedingOrCoagulopathy"
          value="yes"
          bind:group={s.activeBleedingOrCoagulopathy}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Acute stroke, lumbar puncture/epidural within 12h, uncontrolled BP &gt;= 230/120, or neuro/eye surgery?"
  >
    <RadioGroup
      label="Acute stroke, lumbar puncture/epidural within 12h, uncontrolled BP &gt;= 230/120, or neuro/eye surgery?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-neurosurgeryLumbarOrStroke"
          value="no"
          bind:group={s.neurosurgeryLumbarOrStroke}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vte-neurosurgeryLumbarOrStroke"
          value="yes"
          bind:group={s.neurosurgeryLumbarOrStroke}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
