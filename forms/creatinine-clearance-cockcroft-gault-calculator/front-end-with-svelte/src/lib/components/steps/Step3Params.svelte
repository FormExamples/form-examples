<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.params;
</script>

<Fieldset legend="Step 3 of 4 — Cockcroft-Gault dosing inputs">
  <p class="hint">
    Use Ideal Body Weight (or Adjusted Body Weight in obesity) per local antimicrobial/DOAC dosing
    policy.
  </p>

  <Field label="Age (years)" inputId="params-ageYears">
    <NumberInput
      id="params-ageYears"
      label="Age (years)"
      min={18}
      max={120}
      step={1}
      bind:value={s.ageYears}
    />
  </Field>

  <Field label="Dosing body weight (kg — actual, IBW, or AdjBW)" inputId="params-dosingWeightKg">
    <NumberInput
      id="params-dosingWeightKg"
      label="Dosing body weight (kg — actual, IBW, or AdjBW)"
      min={25}
      max={250}
      step={0.5}
      bind:value={s.dosingWeightKg}
    />
  </Field>

  <Field
    label="Serum creatinine (µmol/L; multiply mg/dL by 88.4)"
    inputId="params-serumCreatinineUmolL"
  >
    <NumberInput
      id="params-serumCreatinineUmolL"
      label="Serum creatinine (µmol/L; multiply mg/dL by 88.4)"
      min={20}
      max={2000}
      step={1}
      bind:value={s.serumCreatinineUmolL}
    />
  </Field>

  <Field label="Biological sex">
    <RadioGroup label="Biological sex">
      <label>
        <input type="radio" class="radio-input" name="params-sex" value="male" bind:group={s.sex} />
        Male (×1.00)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="params-sex"
          value="female"
          bind:group={s.sex}
        />
        Female (×0.85)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
