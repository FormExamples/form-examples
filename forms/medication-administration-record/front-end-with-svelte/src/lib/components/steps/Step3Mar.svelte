<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.mar;
</script>

<Fieldset legend="Step 3 of 4 — MAR safety verification (0–4)">
  <p class="hint">
    Verify all four safety checkpoints prior to and upon administering each inpatient dose.
  </p>

  <Field label="Five Rights verified (patient, drug, dose, route, time)?">
    <RadioGroup label="Five Rights verified (patient, drug, dose, route, time)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-fiveRightsVerified"
          value="yes"
          bind:group={s.fiveRightsVerified}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-fiveRightsVerified"
          value="no"
          bind:group={s.fiveRightsVerified}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Allergy &amp; contraindication status checked?">
    <RadioGroup label="Allergy &amp; contraindication status checked?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-allergyChecked"
          value="yes"
          bind:group={s.allergyChecked}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-allergyChecked"
          value="no"
          bind:group={s.allergyChecked}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="High-alert drug independent double-check">
    <RadioGroup label="High-alert drug independent double-check">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-highAlertDoubleChecked"
          value="not-applicable"
          bind:group={s.highAlertDoubleChecked}
        />
        Not a high-alert drug
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-highAlertDoubleChecked"
          value="double-checked"
          bind:group={s.highAlertDoubleChecked}
        />
        High-alert — independently double-checked
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-highAlertDoubleChecked"
          value="missing-double-check"
          bind:group={s.highAlertDoubleChecked}
        />
        High-alert — double-check missing
      </label>
    </RadioGroup>
  </Field>

  <Field label="Dose administration outcome">
    <RadioGroup label="Dose administration outcome">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-administrationStatus"
          value="given-on-time"
          bind:group={s.administrationStatus}
        />
        Given on time
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-administrationStatus"
          value="withheld-clinical-reason"
          bind:group={s.administrationStatus}
        />
        Withheld for documented clinical reason
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mar-administrationStatus"
          value="omitted-critical-dose"
          bind:group={s.administrationStatus}
        />
        Omitted critical medication dose
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
