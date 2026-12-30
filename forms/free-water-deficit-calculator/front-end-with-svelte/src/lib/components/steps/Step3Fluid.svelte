<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.fluid;
</script>

<Fieldset legend="Step 3 of 4 — Hypernatraemia &amp; TBW parameters">
  <p class="hint">
    Remember to add ongoing insensible and urinary free-water losses to the calculated deficit.
  </p>

  <Field label="Body weight (kg)" inputId="fluid-weightKg">
    <NumberInput
      id="fluid-weightKg"
      label="Body weight (kg)"
      min={3}
      max={250}
      step={0.5}
      bind:value={s.weightKg}
    />
  </Field>

  <Field label="Current serum sodium (mmol/L)" inputId="fluid-serumSodiumMmolL">
    <NumberInput
      id="fluid-serumSodiumMmolL"
      label="Current serum sodium (mmol/L)"
      min={120}
      max={200}
      step={1}
      bind:value={s.serumSodiumMmolL}
    />
  </Field>

  <Field label="Total Body Water (TBW) demographic group" inputId="fluid-tbwGroup">
    <Select
      id="fluid-tbwGroup"
      label="Total Body Water (TBW) demographic group"
      bind:value={s.tbwGroup}
    >
      <option value="">— Select —</option>
      <option value="adult-male">Adult male (0.60)</option>
      <option value="adult-female">Adult female (0.50)</option>
      <option value="elderly-male">Elderly male (0.50)</option>
      <option value="elderly-female">Elderly female (0.45)</option>
      <option value="child">Child (0.60)</option>
    </Select>
  </Field>
</Fieldset>
