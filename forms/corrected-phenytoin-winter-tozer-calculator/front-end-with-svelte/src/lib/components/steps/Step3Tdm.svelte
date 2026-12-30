<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.tdm;
</script>

<Fieldset legend="Step 3 of 4 — Phenytoin, albumin &amp; renal failure status">
  <p class="hint">
    1 mg/L = 1 mcg/mL (divide µmol/L by 3.96 to convert to mg/L). Direct free phenytoin is preferred
    in ICU/uraemia/valproate co-therapy.
  </p>

  <Field label="Measured total phenytoin (mg/L or mcg/mL)" inputId="tdm-measuredPhenytoinMgL">
    <NumberInput
      id="tdm-measuredPhenytoinMgL"
      label="Measured total phenytoin (mg/L or mcg/mL)"
      min={0.5}
      max={80}
      step={0.5}
      bind:value={s.measuredPhenytoinMgL}
    />
  </Field>

  <Field label="Serum albumin (g/L; multiply g/dL by 10)" inputId="tdm-serumAlbuminGL">
    <NumberInput
      id="tdm-serumAlbuminGL"
      label="Serum albumin (g/L; multiply g/dL by 10)"
      min={10}
      max={60}
      step={1}
      bind:value={s.serumAlbuminGL}
    />
  </Field>

  <Field label="Severe renal failure / ESRD (CrCl &lt; 10 mL/min)?">
    <RadioGroup label="Severe renal failure / ESRD (CrCl &lt; 10 mL/min)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="tdm-crclUnder10"
          value="no"
          bind:group={s.crclUnder10}
        />
        No (0.2 × Alb + 0.1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="tdm-crclUnder10"
          value="yes"
          bind:group={s.crclUnder10}
        />
        Yes — ESRD / CrCl &lt; 10 (0.1 × Alb + 0.1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
