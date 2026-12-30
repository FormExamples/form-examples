<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.glycaemia;
</script>

<Fieldset legend="Step 3 of 4 — HbA1c &amp; assay reliability">
  <p class="hint">Enter IFCC HbA1c in mmol/mol (e.g. 48 mmol/mol = 6.5% DCCT).</p>

  <Field label="HbA1c (IFCC mmol/mol)" inputId="glycaemia-hba1cIfccMmolMol">
    <NumberInput
      id="glycaemia-hba1cIfccMmolMol"
      label="HbA1c (IFCC mmol/mol)"
      min={15}
      max={180}
      step={1}
      bind:value={s.hba1cIfccMmolMol}
    />
  </Field>

  <Field
    label="Pregnancy, haemolytic anaemia, recent transfusion, EPO, or haemoglobinopathy present?"
  >
    <RadioGroup
      label="Pregnancy, haemolytic anaemia, recent transfusion, EPO, or haemoglobinopathy present?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="glycaemia-alteredRbcTurnover"
          value="no"
          bind:group={s.alteredRbcTurnover}
        />
        No — HbA1c reliable
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="glycaemia-alteredRbcTurnover"
          value="yes"
          bind:group={s.alteredRbcTurnover}
        />
        Yes — HbA1c unreliable
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
