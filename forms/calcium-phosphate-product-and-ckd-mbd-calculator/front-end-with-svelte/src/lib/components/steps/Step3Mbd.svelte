<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.mbd;
</script>

<Fieldset legend="Step 3 of 4 — Corrected calcium &amp; serum phosphate (SI mmol/L)">
  <p class="hint">
    Use albumin-corrected serum calcium (mmol/L) and fasting/pre-dialysis serum phosphate (mmol/L).
  </p>

  <Field
    label="Corrected serum calcium (mmol/L; divide mg/dL by 4.01)"
    inputId="mbd-correctedCalciumMmolL"
  >
    <NumberInput
      id="mbd-correctedCalciumMmolL"
      label="Corrected serum calcium (mmol/L; divide mg/dL by 4.01)"
      min={1.0}
      max={4.5}
      step={0.05}
      bind:value={s.correctedCalciumMmolL}
    />
  </Field>

  <Field label="Serum phosphate (mmol/L; divide mg/dL by 3.10)" inputId="mbd-serumPhosphateMmolL">
    <NumberInput
      id="mbd-serumPhosphateMmolL"
      label="Serum phosphate (mmol/L; divide mg/dL by 3.10)"
      min={0.3}
      max={5.0}
      step={0.05}
      bind:value={s.serumPhosphateMmolL}
    />
  </Field>
</Fieldset>
