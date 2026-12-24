<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateCssrsGrade } from '#lib/engine/cssrs-grader.js';
  import { riskTierDisplay, riskTierColor } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const m = assessment.data.means;
  const grade = $derived(calculateCssrsGrade(assessment.data));
</script>

<Fieldset legend="Step 7 of 8 — Means and protective factors">
  <p class="hint">
    Access to lethal means is a modifiable, high-impact risk factor and always raises a flag. Record
    protective factors that mitigate risk.
  </p>

  <Field label="Access to lethal means" inputId="means-accessToLethalMeans">
    <Select
      id="means-accessToLethalMeans"
      label="Access to lethal means"
      bind:value={m.accessToLethalMeans}
    >
      <option value="">— Select —</option>
      <option value="yes">Yes</option>
      <option value="no">No</option>
      <option value="unknown">Unknown</option>
    </Select>
  </Field>

  <Field label="Protective factors" inputId="means-protectiveFactors">
    <TextAreaInput
      autoResize
      id="means-protectiveFactors"
      label="Protective factors"
      rows={3}
      placeholder="e.g. reasons for living, social support, engagement with care."
      bind:value={m.protectiveFactors}
    />
  </Field>

  <Field label="Live risk tier">
    <span
      class="inline-block rounded-full border px-3 py-1 text-sm font-bold {riskTierColor(
        grade.riskTier
      )}"
    >
      {riskTierDisplay(grade)}
    </span>
  </Field>
</Fieldset>
