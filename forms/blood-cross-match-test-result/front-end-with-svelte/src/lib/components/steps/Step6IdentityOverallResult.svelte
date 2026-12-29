<script lang="ts">
  import { isTwoSampleRuleUnmet } from '#lib/engine/utils.js';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="6. Identity & Overall Result">
  <p class="hint">
    The two-sample group-check rule, the overall result status, the findings narrative, and the
    impression.
  </p>

  <Field label="Two-sample (group-check) rule">
    <CheckboxGroup label="Two-sample (group-check) rule">
      <label>
        <CheckboxInput
          label="The BSH / SHOT two-sample group-check rule was satisfied before issue"
          bind:checked={d.twoSampleRuleMet}
        /> The BSH / SHOT two-sample group-check rule was satisfied before issue
      </label>
    </CheckboxGroup>
  </Field>

  {#if isTwoSampleRuleUnmet(d)}
    <Alert type="error" heading="Two-sample rule not met">
      <p>
        The two-sample group-check rule has not been satisfied. This auto-escalates the follow-up
        urgency to a critical alert. Obtain a second valid group-check sample before issue.
      </p>
    </Alert>
  {/if}

  <Field label="Overall result status" inputId="overallResultStatus">
    <Select
      id="overallResultStatus"
      label="Overall result status"
      bind:value={d.overallResultStatus}
    >
      <option value="">Select…</option>
      <option value="normal">Normal</option>
      <option value="abnormal">Abnormal</option>
      <option value="critical">Critical</option>
    </Select>
  </Field>

  <Field label="Findings narrative" inputId="findingsNarrative">
    <TextAreaInput
      autoResize
      id="findingsNarrative"
      label="Findings narrative"
      rows={5}
      placeholder="Narrative description of the laboratory findings (the body of the report)…"
      bind:value={d.findingsNarrative}
    />
  </Field>

  <Field label="Impression" inputId="impression" required>
    <TextAreaInput
      autoResize
      id="impression"
      label="Impression"
      rows={4}
      placeholder="Summary impression / conclusion answering the compatibility question…"
      bind:value={d.impression}
    />
  </Field>

  <Field label="Recommended follow-up" inputId="recommendedFollowUp">
    <TextAreaInput
      autoResize
      id="recommendedFollowUp"
      label="Recommended follow-up"
      rows={3}
      placeholder="Repeat sample, further investigation, referral, or issue instructions…"
      bind:value={d.recommendedFollowUp}
    />
  </Field>
</Fieldset>
