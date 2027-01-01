<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.decision;
</script>

<Fieldset legend="Step 3 of 7 — Specific decision &amp; practicable support">
  <p class="hint">
    Capacity is decision-specific and time-specific (MCA Principle 2 requires practicable support
    first).
  </p>

  <Field label="Specific decision to be made" inputId="decision-specificDecision">
    <TextAreaInput
      autoResize
      id="decision-specificDecision"
      label="Specific decision to be made"
      placeholder="State the exact clinical, care, or discharge decision..."
      bind:value={s.specificDecision}
    />
  </Field>

  <Field label="Have all practicable steps been taken to help the person decide?">
    <RadioGroup label="Have all practicable steps been taken to help the person decide?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="decision-practicableStepsTaken"
          value="yes"
          bind:group={s.practicableStepsTaken}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="decision-practicableStepsTaken"
          value="no"
          bind:group={s.practicableStepsTaken}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
