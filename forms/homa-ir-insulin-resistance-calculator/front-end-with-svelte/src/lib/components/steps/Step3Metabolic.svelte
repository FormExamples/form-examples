<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.metabolic;
</script>

<Fieldset legend="Step 3 of 4 — Paired fasting glucose &amp; insulin">
  <p class="hint">
    Requires strict 8–12 hour fasting venous sample (1 µU/mL = 6.945 pmol/L insulin).
  </p>

  <Field
    label="Fasting plasma glucose (mmol/L; divide mg/dL by 18)"
    inputId="metabolic-fastingGlucoseMmolL"
  >
    <NumberInput
      id="metabolic-fastingGlucoseMmolL"
      label="Fasting plasma glucose (mmol/L; divide mg/dL by 18)"
      min={2.0}
      max={30.0}
      step={0.1}
      bind:value={s.fastingGlucoseMmolL}
    />
  </Field>

  <Field label="Fasting serum insulin (µU/mL or mU/L)" inputId="metabolic-fastingInsulinMuL">
    <NumberInput
      id="metabolic-fastingInsulinMuL"
      label="Fasting serum insulin (µU/mL or mU/L)"
      min={0.5}
      max={300.0}
      step={0.5}
      bind:value={s.fastingInsulinMuL}
    />
  </Field>

  <Field label="Confirmed &gt;= 8-hour overnight fast?">
    <RadioGroup label="Confirmed &gt;= 8-hour overnight fast?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="metabolic-fastingConfirmed"
          value="yes"
          bind:group={s.fastingConfirmed}
        />
        Yes — fasting confirmed
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="metabolic-fastingConfirmed"
          value="no"
          bind:group={s.fastingConfirmed}
        />
        No — non-fasting / unknown
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
