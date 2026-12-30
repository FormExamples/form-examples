<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.glycaemia;
</script>

<Fieldset legend="Step 3 of 6 — Glycaemic control &amp; hypoglycaemia">
  <p class="hint">Review latest HbA1c and screen for severe hypoglycaemia or impaired awareness.</p>

  <Field label="Latest HbA1c result">
    <RadioGroup label="Latest HbA1c result">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="glycaemia-hba1cBand"
          value="at-target"
          bind:group={s.hba1cBand}
        />
        &lt;=58 mmol/mol / at individualized target (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="glycaemia-hba1cBand"
          value="59-75"
          bind:group={s.hba1cBand}
        />
        59–75 mmol/mol (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="glycaemia-hba1cBand"
          value="over-75"
          bind:group={s.hba1cBand}
        />
        &gt;75 mmol/mol (+3)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Severe hypoglycaemia or impaired awareness in past 12 months?">
    <RadioGroup label="Severe hypoglycaemia or impaired awareness in past 12 months?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="glycaemia-severeHypoglycaemia"
          value="no"
          bind:group={s.severeHypoglycaemia}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="glycaemia-severeHypoglycaemia"
          value="yes"
          bind:group={s.severeHypoglycaemia}
        />
        Yes (+3)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
