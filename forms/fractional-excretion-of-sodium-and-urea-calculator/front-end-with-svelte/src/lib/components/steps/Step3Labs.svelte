<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.labs;
</script>

<Fieldset legend="Step 3 of 4 — Paired serum &amp; spot urine chemistry">
  <p class="hint">
    Enter paired serum and spot urine sodium, creatinine, and urea plus recent diuretic exposure.
  </p>

  <Field label="Serum sodium (mmol/L)" inputId="labs-serumSodiumMmolL">
    <NumberInput
      id="labs-serumSodiumMmolL"
      label="Serum sodium (mmol/L)"
      min={100}
      max={190}
      step={1}
      bind:value={s.serumSodiumMmolL}
    />
  </Field>

  <Field label="Spot urine sodium (mmol/L)" inputId="labs-urineSodiumMmolL">
    <NumberInput
      id="labs-urineSodiumMmolL"
      label="Spot urine sodium (mmol/L)"
      min={1}
      max={300}
      step={1}
      bind:value={s.urineSodiumMmolL}
    />
  </Field>

  <Field label="Serum creatinine (µmol/L)" inputId="labs-serumCreatinineUmolL">
    <NumberInput
      id="labs-serumCreatinineUmolL"
      label="Serum creatinine (µmol/L)"
      min={20}
      max={2000}
      step={1}
      bind:value={s.serumCreatinineUmolL}
    />
  </Field>

  <Field label="Spot urine creatinine (mmol/L)" inputId="labs-urineCreatinineMmolL">
    <NumberInput
      id="labs-urineCreatinineMmolL"
      label="Spot urine creatinine (mmol/L)"
      min={0.5}
      max={50}
      step={0.1}
      bind:value={s.urineCreatinineMmolL}
    />
  </Field>

  <Field label="Serum urea (mmol/L)" inputId="labs-serumUreaMmolL">
    <NumberInput
      id="labs-serumUreaMmolL"
      label="Serum urea (mmol/L)"
      min={1}
      max={80}
      step={0.5}
      bind:value={s.serumUreaMmolL}
    />
  </Field>

  <Field label="Spot urine urea (mmol/L)" inputId="labs-urineUreaMmolL">
    <NumberInput
      id="labs-urineUreaMmolL"
      label="Spot urine urea (mmol/L)"
      min={5}
      max={800}
      step={1}
      bind:value={s.urineUreaMmolL}
    />
  </Field>

  <Field label="Recent loop or thiazide diuretic therapy?">
    <RadioGroup label="Recent loop or thiazide diuretic therapy?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="labs-onDiuretics"
          value="no"
          bind:group={s.onDiuretics}
        />
        No — interpret FENa
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="labs-onDiuretics"
          value="yes"
          bind:group={s.onDiuretics}
        />
        Yes — switch to FEUrea
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
