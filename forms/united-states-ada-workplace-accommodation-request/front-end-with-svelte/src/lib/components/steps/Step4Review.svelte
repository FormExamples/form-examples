<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.review;
</script>

<Fieldset legend="Step 4 of 5 — Interactive process &amp; compliance">
  <p class="hint">
    Verify good-faith interactive dialogue, undue-hardship assessment, and medical-file
    confidentiality.
  </p>

  <Field label="Interactive process dialogue held with employee?">
    <RadioGroup label="Interactive process dialogue held with employee?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="review-interactiveDialogueHeld"
          value="yes"
          bind:group={s.interactiveDialogueHeld}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="review-interactiveDialogueHeld"
          value="no"
          bind:group={s.interactiveDialogueHeld}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Is employer asserting undue hardship?">
    <RadioGroup label="Is employer asserting undue hardship?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="review-undueHardshipClaimed"
          value="no"
          bind:group={s.undueHardshipClaimed}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="review-undueHardshipClaimed"
          value="yes"
          bind:group={s.undueHardshipClaimed}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Medical documentation stored separately from personnel file (42 U.S.C. 12112(d)(3))?"
  >
    <RadioGroup
      label="Medical documentation stored separately from personnel file (42 U.S.C. 12112(d)(3))?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="review-confidentialFileSeparated"
          value="yes"
          bind:group={s.confidentialFileSeparated}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="review-confidentialFileSeparated"
          value="no"
          bind:group={s.confidentialFileSeparated}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
