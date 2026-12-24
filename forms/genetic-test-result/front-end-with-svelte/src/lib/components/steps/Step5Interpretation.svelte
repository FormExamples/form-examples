<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="5. Interpretation">
  <p class="hint">The interpretation, summary impression, and ACMG reporting category.</p>

  <Field label="Interpretation" inputId="interpretation">
    <TextAreaInput
      autoResize
      id="interpretation"
      label="Interpretation"
      rows={4}
      placeholder="Interpretation of the variant(s) in the context of the phenotype and family history…"
      bind:value={d.interpretation}
    />
  </Field>

  <Field label="Impression" inputId="impression" required>
    <TextAreaInput
      autoResize
      id="impression"
      label="Impression"
      rows={3}
      placeholder="Summary impression / conclusion answering the clinical question…"
      bind:value={d.impression}
    />
  </Field>

  <Field
    label="Reporting category (ACMG class)"
    inputId="reportingCategory"
    description="Free-text structured-reporting category, e.g. “Class 5 — pathogenic”."
  >
    <TextInput
      id="reportingCategory"
      aria-describedby="reportingCategory-desc"
      label="Reporting category"
      placeholder="e.g. Class 5 — pathogenic"
      bind:value={d.reportingCategory}
    />
  </Field>
</Fieldset>
