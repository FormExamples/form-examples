<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.care;
</script>

<Fieldset legend="Step 5 of 6 — Care processes (inhaler &amp; PAAP)">
  <p class="hint">Core NHS QOF annual review quality checks.</p>

  <Field label="Observed inhaler technique satisfactory?">
    <RadioGroup label="Observed inhaler technique satisfactory?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="care-inhalerTechniqueSatisfactory"
          value="yes"
          bind:group={s.inhalerTechniqueSatisfactory}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="care-inhalerTechniqueSatisfactory"
          value="no"
          bind:group={s.inhalerTechniqueSatisfactory}
        />
        No (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Written personalized asthma action plan (PAAP) up to date?">
    <RadioGroup label="Written personalized asthma action plan (PAAP) up to date?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="care-actionPlanCurrent"
          value="yes"
          bind:group={s.actionPlanCurrent}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="care-actionPlanCurrent"
          value="no"
          bind:group={s.actionPlanCurrent}
        />
        No (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
