<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.abg;
</script>

<Fieldset legend="Step 3 of 4 — Arterial blood gas inputs">
  <p class="hint">
    Use only when primary metabolic acidosis (pH &lt; 7.35, low HCO3-) is present; 1 kPa = 7.5 mmHg.
  </p>

  <Field label="Serum bicarbonate HCO3- (mmol/L)" inputId="abg-bicarbonateMmolL">
    <NumberInput
      id="abg-bicarbonateMmolL"
      label="Serum bicarbonate HCO3- (mmol/L)"
      min={2}
      max={30}
      step={0.5}
      bind:value={s.bicarbonateMmolL}
    />
  </Field>

  <Field label="Measured arterial PaCO2 (mmHg)" inputId="abg-actualPaco2MmHg">
    <NumberInput
      id="abg-actualPaco2MmHg"
      label="Measured arterial PaCO2 (mmHg)"
      min={8}
      max={120}
      step={0.5}
      bind:value={s.actualPaco2MmHg}
    />
  </Field>
</Fieldset>
