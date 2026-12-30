<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.labs;
</script>

<Fieldset legend="Step 3 of 4 — KFRE 4-variable inputs">
  <p class="hint">Enter age, biological sex, eGFR, and urine albumin-to-creatinine ratio (uACR).</p>

  <Field label="Age (years)" inputId="labs-ageYears">
    <NumberInput
      id="labs-ageYears"
      label="Age (years)"
      min={18}
      max={120}
      step={1}
      bind:value={s.ageYears}
    />
  </Field>

  <Field label="Biological sex">
    <RadioGroup label="Biological sex">
      <label>
        <input type="radio" class="radio-input" name="labs-sex" value="female" bind:group={s.sex} />
        Female
      </label>
      <label>
        <input type="radio" class="radio-input" name="labs-sex" value="male" bind:group={s.sex} />
        Male
      </label>
    </RadioGroup>
  </Field>

  <Field label="eGFR (mL/min/1.73m²)" inputId="labs-egfrMlMin">
    <NumberInput
      id="labs-egfrMlMin"
      label="eGFR (mL/min/1.73m²)"
      min={2}
      max={150}
      step={1}
      bind:value={s.egfrMlMin}
    />
  </Field>

  <Field label="Urine ACR (mg/mmol)" inputId="labs-uacrMgMmol">
    <NumberInput
      id="labs-uacrMgMmol"
      label="Urine ACR (mg/mmol)"
      min={0.1}
      max={2000}
      step={0.1}
      bind:value={s.uacrMgMmol}
    />
  </Field>
</Fieldset>
