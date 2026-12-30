<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.signatures;
</script>

<Fieldset legend="Step 4 of 5 — Statutory signatures">
  <p class="hint">Both signatures are required for EMS and hospitals to honour the POLST.</p>

  <Field
    label="Signed and dated by authorized healthcare professional (MD/DO/NP/PA per state law)?"
  >
    <RadioGroup
      label="Signed and dated by authorized healthcare professional (MD/DO/NP/PA per state law)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signatures-clinicianSigned"
          value="yes"
          bind:group={s.clinicianSigned}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signatures-clinicianSigned"
          value="no"
          bind:group={s.clinicianSigned}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Signed and dated by patient or legally authorized surrogate?">
    <RadioGroup label="Signed and dated by patient or legally authorized surrogate?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signatures-patientOrSurrogateSigned"
          value="yes"
          bind:group={s.patientOrSurrogateSigned}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signatures-patientOrSurrogateSigned"
          value="no"
          bind:group={s.patientOrSurrogateSigned}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
