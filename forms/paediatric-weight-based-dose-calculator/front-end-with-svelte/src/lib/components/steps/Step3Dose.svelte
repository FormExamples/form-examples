<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.dose;
</script>

<Fieldset legend="Step 3 of 4 — Weight, regimen &amp; liquid strength">
  <p class="hint">
    Always verify measured weight in kg (never lb) and confirm strength on the bottle label (mg per
    5 mL).
  </p>

  <Field label="Child measured weight (kg)" inputId="dose-weightKg">
    <NumberInput
      id="dose-weightKg"
      label="Child measured weight (kg)"
      min={1}
      max={120}
      step={0.1}
      bind:value={s.weightKg}
    />
  </Field>

  <Field label="Target daily dose (mg/kg/day)" inputId="dose-mgPerKgPerDay">
    <NumberInput
      id="dose-mgPerKgPerDay"
      label="Target daily dose (mg/kg/day)"
      min={0.1}
      max={400}
      step={0.5}
      bind:value={s.mgPerKgPerDay}
    />
  </Field>

  <Field label="Number of divided doses per day (1–6)" inputId="dose-dosesPerDay">
    <NumberInput
      id="dose-dosesPerDay"
      label="Number of divided doses per day (1–6)"
      min={1}
      max={6}
      step={1}
      bind:value={s.dosesPerDay}
    />
  </Field>

  <Field label="Adult maximum single dose cap (mg)" inputId="dose-adultMaxSingleDoseMg">
    <NumberInput
      id="dose-adultMaxSingleDoseMg"
      label="Adult maximum single dose cap (mg)"
      min={1}
      max={4000}
      step={1}
      bind:value={s.adultMaxSingleDoseMg}
    />
  </Field>

  <Field label="Oral suspension strength (mg per 5 mL)" inputId="dose-suspensionMgPer5Ml">
    <NumberInput
      id="dose-suspensionMgPer5Ml"
      label="Oral suspension strength (mg per 5 mL)"
      min={1}
      max={2000}
      step={1}
      bind:value={s.suspensionMgPer5Ml}
    />
  </Field>
</Fieldset>
