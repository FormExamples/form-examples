<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.infusion;
</script>

<Fieldset legend="Step 3 of 4 — Weight, target dose &amp; bag/syringe concentration">
  <p class="hint">
    Verify syringe/bag total drug (mg) and total diluent volume (mL) against ICU standardized
    concentrations.
  </p>

  <Field label="Patient dosing weight (kg)" inputId="infusion-weightKg">
    <NumberInput
      id="infusion-weightKg"
      label="Patient dosing weight (kg)"
      min={2}
      max={250}
      step={0.5}
      bind:value={s.weightKg}
    />
  </Field>

  <Field label="Target continuous dose (mcg/kg/min)" inputId="infusion-targetMcgKgMin">
    <NumberInput
      id="infusion-targetMcgKgMin"
      label="Target continuous dose (mcg/kg/min)"
      min={0.01}
      max={500}
      step={0.01}
      bind:value={s.targetMcgKgMin}
    />
  </Field>

  <Field label="Total drug in syringe/bag (mg)" inputId="infusion-drugAmountMg">
    <NumberInput
      id="infusion-drugAmountMg"
      label="Total drug in syringe/bag (mg)"
      min={0.5}
      max={2000}
      step={0.5}
      bind:value={s.drugAmountMg}
    />
  </Field>

  <Field label="Total diluent volume (mL)" inputId="infusion-diluentVolumeMl">
    <NumberInput
      id="infusion-diluentVolumeMl"
      label="Total diluent volume (mL)"
      min={10}
      max={1000}
      step={1}
      bind:value={s.diluentVolumeMl}
    />
  </Field>

  <Field label="Vasopressor, inotrope, or ISMP high-alert medication?">
    <RadioGroup label="Vasopressor, inotrope, or ISMP high-alert medication?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="infusion-isVasopressorOrHighAlert"
          value="yes"
          bind:group={s.isVasopressorOrHighAlert}
        />
        Yes — high-alert double-check required
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="infusion-isVasopressorOrHighAlert"
          value="no"
          bind:group={s.isVasopressorOrHighAlert}
        />
        No — standard infusion
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
