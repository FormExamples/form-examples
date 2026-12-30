<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.checks;
</script>

<Fieldset legend="Step 3 of 5 — Pre-transfusion bedside safety checks">
  <p class="hint">All five bedside checks must be confirmed YES before connecting the component.</p>

  <Field label="Positive patient identity &amp; wristband matched by bedside checker(s)?">
    <RadioGroup label="Positive patient identity &amp; wristband matched by bedside checker(s)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-twoPersonIdVerified"
          value="yes"
          bind:group={s.twoPersonIdVerified}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-twoPersonIdVerified"
          value="no"
          bind:group={s.twoPersonIdVerified}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="ABO/RhD compatibility &amp; unit donation number match prescription and lab label?">
    <RadioGroup
      label="ABO/RhD compatibility &amp; unit donation number match prescription and lab label?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-bloodGroupCompatibilityChecked"
          value="yes"
          bind:group={s.bloodGroupCompatibilityChecked}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-bloodGroupCompatibilityChecked"
          value="no"
          bind:group={s.bloodGroupCompatibilityChecked}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Component in date, intact pack, no clots/discolouration/leaks?">
    <RadioGroup label="Component in date, intact pack, no clots/discolouration/leaks?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-expiryAndVisualIntegrityOk"
          value="yes"
          bind:group={s.expiryAndVisualIntegrityOk}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-expiryAndVisualIntegrityOk"
          value="no"
          bind:group={s.expiryAndVisualIntegrityOk}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Special requirements verified (irradiated, CMV-neg, phenotype-matched)?">
    <RadioGroup label="Special requirements verified (irradiated, CMV-neg, phenotype-matched)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-specialRequirementsChecked"
          value="yes"
          bind:group={s.specialRequirementsChecked}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-specialRequirementsChecked"
          value="no"
          bind:group={s.specialRequirementsChecked}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Patient consent for blood transfusion documented?">
    <RadioGroup label="Patient consent for blood transfusion documented?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-informedConsentDocumented"
          value="yes"
          bind:group={s.informedConsentDocumented}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="checks-informedConsentDocumented"
          value="no"
          bind:group={s.informedConsentDocumented}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
