<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="6. Impression">
  <p class="hint">
    The summary impression, structured-reporting category, and recommended follow-up.
  </p>

  <Field label="Impression" inputId="impression" required>
    <TextAreaInput
      autoResize
      id="impression"
      label="Impression"
      rows={4}
      placeholder="Summary impression / conclusion answering the clinical question…"
      bind:value={d.impression}
    />
  </Field>

  <Field
    label="Reporting category"
    inputId="reportingCategory"
    description="Structured-reporting category label, e.g. an eGFR CKD stage or a glycaemic band."
  >
    <TextInput
      id="reportingCategory"
      aria-describedby="reportingCategory-desc"
      label="Reporting category"
      placeholder="e.g. eGFR CKD G3a, HbA1c diabetes range"
      bind:value={d.reportingCategory}
    />
  </Field>

  <Field label="Recommended follow-up" inputId="recommendedFollowUp">
    <TextAreaInput
      autoResize
      id="recommendedFollowUp"
      label="Recommended follow-up"
      rows={3}
      placeholder="Recommended follow-up testing, referral, or management…"
      bind:value={d.recommendedFollowUp}
    />
  </Field>
</Fieldset>
