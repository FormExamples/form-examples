<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.labs;
</script>

<Fieldset legend="Step 3 of 4 — UKELD SI laboratory inputs">
  <p class="hint">
    Creatinine is capped at 400 µmol/L and sodium bounded 112–150 mmol/L per NHSBT rules.
  </p>

  <Field label="INR" inputId="labs-inr">
    <NumberInput id="labs-inr" label="INR" min={0.8} max={12.0} step={0.1} bind:value={s.inr} />
  </Field>

  <Field label="Serum creatinine (µmol/L)" inputId="labs-creatinineUmolL">
    <NumberInput
      id="labs-creatinineUmolL"
      label="Serum creatinine (µmol/L)"
      min={20}
      max={1000}
      step={1}
      bind:value={s.creatinineUmolL}
    />
  </Field>

  <Field label="Serum bilirubin (µmol/L)" inputId="labs-bilirubinUmolL">
    <NumberInput
      id="labs-bilirubinUmolL"
      label="Serum bilirubin (µmol/L)"
      min={2}
      max={1200}
      step={1}
      bind:value={s.bilirubinUmolL}
    />
  </Field>

  <Field label="Serum sodium (mmol/L)" inputId="labs-sodiumMmolL">
    <NumberInput
      id="labs-sodiumMmolL"
      label="Serum sodium (mmol/L)"
      min={110}
      max={160}
      step={1}
      bind:value={s.sodiumMmolL}
    />
  </Field>
</Fieldset>
