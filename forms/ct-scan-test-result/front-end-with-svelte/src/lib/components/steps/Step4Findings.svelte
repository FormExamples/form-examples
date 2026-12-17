<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '#lib/components/ui/Alert.svelte';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="4. Findings">
  <p class="hint">The narrative findings plus structured finding flags.</p>

  <Field label="Findings narrative" inputId="findingsNarrative">
    <TextAreaInput
      id="findingsNarrative"
      label="Findings narrative"
      rows={5}
      placeholder="Narrative description of the imaging findings (the body of the report)…"
      bind:value={d.findingsNarrative}
    />
  </Field>

  <Field label="Structured findings">
    <CheckboxGroup label="Structured findings">
      <label>
        <CheckboxInput label="Acute finding" bind:checked={d.acuteFinding} /> Acute finding
      </label>
      <label>
        <CheckboxInput label="Mass or lesion" bind:checked={d.massOrLesion} /> Mass or lesion
      </label>
      <label><CheckboxInput label="Haemorrhage" bind:checked={d.haemorrhage} /> Haemorrhage</label>
      <label><CheckboxInput label="Infarct" bind:checked={d.infarct} /> Infarct</label>
      <label><CheckboxInput label="Fracture" bind:checked={d.fracture} /> Fracture</label>
      <label>
        <CheckboxInput label="Infection / inflammation" bind:checked={d.infectionInflammation} /> Infection
        / inflammation
      </label>
      <label><CheckboxInput label="Obstruction" bind:checked={d.obstruction} /> Obstruction</label>
      <label>
        <CheckboxInput label="Incidental finding" bind:checked={d.incidentalFinding} /> Incidental finding
      </label>
    </CheckboxGroup>
  </Field>

  {#if d.haemorrhage || d.infarct}
    <Alert type="error" heading="Critical finding selected">
      <p>
        A haemorrhage or infarct auto-escalates the follow-up urgency to a critical alert. Ensure
        the result is communicated to the referrer on sign-off.
      </p>
    </Alert>
  {/if}
</Fieldset>
