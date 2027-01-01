<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.sbar;
</script>

<Fieldset legend="Step 3 of 5 — SBAR structured communication">
  <p class="hint">Complete all four SBAR elements concisely and factually.</p>

  <Field
    label="S — Situation (who you are, patient, exact concern/reason for call)"
    inputId="sbar-situation"
  >
    <TextAreaInput
      autoResize
      id="sbar-situation"
      label="S — Situation (who you are, patient, exact concern/reason for call)"
      placeholder=""
      bind:value={s.situation}
    />
  </Field>

  <Field
    label="B — Background (admission diagnosis, key history, baseline status, meds/allergies)"
    inputId="sbar-background"
  >
    <TextAreaInput
      autoResize
      id="sbar-background"
      label="B — Background (admission diagnosis, key history, baseline status, meds/allergies)"
      placeholder=""
      bind:value={s.background}
    />
  </Field>

  <Field
    label="A — Assessment (current NEWS2/vitals, clinical impression, what you think is happening)"
    inputId="sbar-assessment"
  >
    <TextAreaInput
      autoResize
      id="sbar-assessment"
      label="A — Assessment (current NEWS2/vitals, clinical impression, what you think is happening)"
      placeholder=""
      bind:value={s.assessment}
    />
  </Field>

  <Field
    label="R — Recommendation (exact action, investigation, or bedside review timeframe needed)"
    inputId="sbar-recommendation"
  >
    <TextAreaInput
      autoResize
      id="sbar-recommendation"
      label="R — Recommendation (exact action, investigation, or bedside review timeframe needed)"
      placeholder=""
      bind:value={s.recommendation}
    />
  </Field>
</Fieldset>
