<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.pasi;
</script>

<Fieldset legend="Step 3 of 4 — PASI 4 body regions (0–72)">
  <p class="hint">
    Area: 0=0%, 1=&lt;10%, 2=10–29%, 3=30–49%, 4=50–69%, 5=70–89%, 6=90–100%. Severity sum =
    Erythema (0–4) + Induration (0–4) + Desquamation (0–4) = 0–12.
  </p>

  <Field label="Head &amp; neck area (0–6)" inputId="pasi-headArea">
    <NumberInput
      id="pasi-headArea"
      label="Head &amp; neck area (0–6)"
      min={0}
      max={6}
      step={1}
      bind:value={s.headArea}
    />
  </Field>

  <Field label="Head &amp; neck severity sum E+I+D (0–12)" inputId="pasi-headSeveritySum">
    <NumberInput
      id="pasi-headSeveritySum"
      label="Head &amp; neck severity sum E+I+D (0–12)"
      min={0}
      max={12}
      step={1}
      bind:value={s.headSeveritySum}
    />
  </Field>

  <Field label="Upper limbs area (0–6)" inputId="pasi-upperArea">
    <NumberInput
      id="pasi-upperArea"
      label="Upper limbs area (0–6)"
      min={0}
      max={6}
      step={1}
      bind:value={s.upperArea}
    />
  </Field>

  <Field label="Upper limbs severity sum E+I+D (0–12)" inputId="pasi-upperSeveritySum">
    <NumberInput
      id="pasi-upperSeveritySum"
      label="Upper limbs severity sum E+I+D (0–12)"
      min={0}
      max={12}
      step={1}
      bind:value={s.upperSeveritySum}
    />
  </Field>

  <Field label="Trunk area (0–6)" inputId="pasi-trunkArea">
    <NumberInput
      id="pasi-trunkArea"
      label="Trunk area (0–6)"
      min={0}
      max={6}
      step={1}
      bind:value={s.trunkArea}
    />
  </Field>

  <Field label="Trunk severity sum E+I+D (0–12)" inputId="pasi-trunkSeveritySum">
    <NumberInput
      id="pasi-trunkSeveritySum"
      label="Trunk severity sum E+I+D (0–12)"
      min={0}
      max={12}
      step={1}
      bind:value={s.trunkSeveritySum}
    />
  </Field>

  <Field label="Lower limbs area (0–6)" inputId="pasi-lowerArea">
    <NumberInput
      id="pasi-lowerArea"
      label="Lower limbs area (0–6)"
      min={0}
      max={6}
      step={1}
      bind:value={s.lowerArea}
    />
  </Field>

  <Field label="Lower limbs severity sum E+I+D (0–12)" inputId="pasi-lowerSeveritySum">
    <NumberInput
      id="pasi-lowerSeveritySum"
      label="Lower limbs severity sum E+I+D (0–12)"
      min={0}
      max={12}
      step={1}
      bind:value={s.lowerSeveritySum}
    />
  </Field>
</Fieldset>
