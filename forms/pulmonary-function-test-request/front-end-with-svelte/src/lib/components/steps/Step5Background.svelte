<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.background;
</script>

<Fieldset legend="5. Background">
  <p class="hint">Smoking status and current inhalers / respiratory medication.</p>

  <Field label="Smoking status" inputId="smokingStatus">
    <Select label="Smoking status" id="smokingStatus" bind:value={d.smokingStatus}>
      <option value="">— Select —</option>
      <option value="never">Never</option>
      <option value="ex">Ex-smoker</option>
      <option value="current">Current</option>
    </Select>
  </Field>

  <Field
    label="Current inhalers / respiratory medication"
    inputId="currentInhalers"
    description="Relevant to withhold instructions before reversibility testing."
  >
    <TextAreaInput
      autoResize
      id="currentInhalers"
      aria-describedby="currentInhalers-desc"
      label="Current inhalers / respiratory medication"
      rows={2}
      bind:value={d.currentInhalers}
    />
  </Field>
</Fieldset>
