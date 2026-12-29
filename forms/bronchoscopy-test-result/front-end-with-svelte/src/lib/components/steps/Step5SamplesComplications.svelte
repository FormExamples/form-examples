<script lang="ts">
  import { hasCriticalComplication } from '#lib/engine/utils.js';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="5. Samples & Complications">
  <p class="hint">Samples taken during the procedure and any procedural complication.</p>

  <Field
    label="Samples taken"
    inputId="samplesTaken"
    description="e.g. biopsy, BAL, brushings, EBUS-TBNA."
  >
    <TextAreaInput
      autoResize
      id="samplesTaken"
      aria-describedby="samplesTaken-desc"
      label="Samples taken"
      rows={3}
      placeholder="Samples taken during the procedure…"
      bind:value={d.samplesTaken}
    />
  </Field>

  <Field label="Complication" inputId="complication">
    <Select id="complication" label="Complication" bind:value={d.complication}>
      <option value="">Select…</option>
      <option value="none">None</option>
      <option value="bleeding">Bleeding</option>
      <option value="pneumothorax">Pneumothorax</option>
      <option value="hypoxia">Hypoxia</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  {#if hasCriticalComplication(d)}
    <Alert type="error" heading="Critical complication selected">
      <p>
        Procedural bleeding or pneumothorax auto-escalates the follow-up urgency to a critical
        alert. Ensure the result is communicated to the referrer on sign-off.
      </p>
    </Alert>
  {/if}
</Fieldset>
