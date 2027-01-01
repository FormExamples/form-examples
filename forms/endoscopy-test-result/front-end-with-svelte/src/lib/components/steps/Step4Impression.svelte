<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput, TextAreaInput, CheckboxInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data;
</script>

<Fieldset legend="Step 4 of 4 — Impression &amp; communication">
  <p class="hint">
    Summarize findings, clinical impression, surveillance plan, and critical-result communication.
  </p>

  <Field label="Findings narrative" inputId="impression-findingsNarrative">
    <TextAreaInput
      autoResize
      id="impression-findingsNarrative"
      label="Findings narrative"
      placeholder="Detailed mucosal and anatomical findings..."
      bind:value={s.findingsNarrative}
    />
  </Field>

  <Field label="Clinical impression" inputId="impression-impression">
    <TextAreaInput
      autoResize
      id="impression-impression"
      label="Clinical impression"
      placeholder="Primary endoscopic diagnosis..."
      bind:value={s.impression}
    />
  </Field>

  <Field label="Structured reporting label" inputId="impression-reportingCategory">
    <TextInput
      id="impression-reportingCategory"
      label="Structured reporting label"
      placeholder="e.g. Prague C2M4 / Forrest Ib / Normal"
      bind:value={s.reportingCategory}
    />
  </Field>

  <Field label="Recommended follow-up" inputId="impression-recommendedFollowUp">
    <TextAreaInput
      autoResize
      id="impression-recommendedFollowUp"
      label="Recommended follow-up"
      placeholder=""
      bind:value={s.recommendedFollowUp}
    />
  </Field>

  <Field
    label="Critical result communicated to clinical team"
    inputId="impression-criticalResultCommunicated"
  >
    <CheckboxInput
      id="impression-criticalResultCommunicated"
      label="Critical result communicated to clinical team"
      bind:checked={s.criticalResultCommunicated}
    />
  </Field>

  <Field label="Communicated to (name &amp; role)" inputId="impression-reportedTo">
    <TextInput
      id="impression-reportedTo"
      label="Communicated to (name &amp; role)"
      bind:value={s.reportedTo}
    />
  </Field>
</Fieldset>
