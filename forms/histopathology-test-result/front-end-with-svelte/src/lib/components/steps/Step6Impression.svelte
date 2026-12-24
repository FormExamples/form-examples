<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="6. Impression">
  <p class="hint">
    The summary impression, structured grade/stage summary, and recommended follow-up.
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
    label="Reporting category (grade/stage summary)"
    inputId="reportingCategory"
    description="RCPath cancer-dataset grade/stage summary line, e.g. 'pT1c pN0, moderately differentiated'."
  >
    <TextInput
      id="reportingCategory"
      aria-describedby="reportingCategory-desc"
      label="Reporting category (grade/stage summary)"
      placeholder="e.g. pT1c pN0, moderately differentiated"
      bind:value={d.reportingCategory}
    />
  </Field>

  <Field label="Recommended follow-up" inputId="recommendedFollowUp">
    <TextAreaInput
      autoResize
      id="recommendedFollowUp"
      label="Recommended follow-up"
      rows={3}
      placeholder="Recommended follow-up, referral, MDT discussion, or management…"
      bind:value={d.recommendedFollowUp}
    />
  </Field>
</Fieldset>
