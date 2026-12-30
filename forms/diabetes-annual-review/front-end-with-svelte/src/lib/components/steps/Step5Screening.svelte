<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.screening;
</script>

<Fieldset legend="Step 5 of 6 — Foot, retinal &amp; lipid care processes">
  <p class="hint">
    Verify diabetic foot examination, eye screening, and statin/cardiorenal optimization.
  </p>

  <Field label="Diabetic foot examination risk status">
    <RadioGroup label="Diabetic foot examination risk status">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="screening-footRiskStatus"
          value="low"
          bind:group={s.footRiskStatus}
        />
        Low risk (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="screening-footRiskStatus"
          value="high-moderate"
          bind:group={s.footRiskStatus}
        />
        Moderate / high risk (+2)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="screening-footRiskStatus"
          value="active-ulcer"
          bind:group={s.footRiskStatus}
        />
        Active ulcer / suspected Charcot (+4)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Diabetic eye screening up to date?">
    <RadioGroup label="Diabetic eye screening up to date?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="screening-retinalScreeningCurrent"
          value="yes"
          bind:group={s.retinalScreeningCurrent}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="screening-retinalScreeningCurrent"
          value="no"
          bind:group={s.retinalScreeningCurrent}
        />
        No (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Lipid profile and statin/SGLT2i therapy reviewed?">
    <RadioGroup label="Lipid profile and statin/SGLT2i therapy reviewed?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="screening-lipidsAndStatinReviewed"
          value="yes"
          bind:group={s.lipidsAndStatinReviewed}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="screening-lipidsAndStatinReviewed"
          value="no"
          bind:group={s.lipidsAndStatinReviewed}
        />
        No (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
