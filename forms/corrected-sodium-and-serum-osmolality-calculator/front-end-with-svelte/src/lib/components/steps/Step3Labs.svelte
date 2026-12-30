<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.labs;
</script>

<Fieldset legend="Step 3 of 4 — Serum chemistry inputs (SI mmol/L)">
  <p class="hint">
    Enter measured serum sodium, glucose, urea (all mmol/L), and lab-measured osmolality (mOsm/kg).
  </p>

  <Field label="Measured sodium (mmol/L)" inputId="labs-measuredSodiumMmolL">
    <NumberInput
      id="labs-measuredSodiumMmolL"
      label="Measured sodium (mmol/L)"
      min={90}
      max={200}
      step={0.5}
      bind:value={s.measuredSodiumMmolL}
    />
  </Field>

  <Field label="Serum glucose (mmol/L)" inputId="labs-glucoseMmolL">
    <NumberInput
      id="labs-glucoseMmolL"
      label="Serum glucose (mmol/L)"
      min={0.5}
      max={100}
      step={0.1}
      bind:value={s.glucoseMmolL}
    />
  </Field>

  <Field label="Serum urea (mmol/L)" inputId="labs-ureaMmolL">
    <NumberInput
      id="labs-ureaMmolL"
      label="Serum urea (mmol/L)"
      min={0.5}
      max={80}
      step={0.1}
      bind:value={s.ureaMmolL}
    />
  </Field>

  <Field label="Measured serum osmolality (mOsm/kg)" inputId="labs-measuredOsmolalityMosmKg">
    <NumberInput
      id="labs-measuredOsmolalityMosmKg"
      label="Measured serum osmolality (mOsm/kg)"
      min={200}
      max={500}
      step={1}
      bind:value={s.measuredOsmolalityMosmKg}
    />
  </Field>
</Fieldset>
