<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { requestStore } from '#lib/stores/result.svelte.js';

  let d = $derived(requestStore.data);
</script>

<Fieldset legend="6. Cardiac History">
  <p class="hint">Cardiac history, risk factors, and current medications.</p>

  <Field label="History and risk factors">
    <CheckboxGroup label="History and risk factors">
      <label>
        <CheckboxInput
          label="Known coronary artery disease"
          bind:checked={d.history.knownCoronaryArteryDisease}
        /> Known coronary artery disease
      </label>
      <label>
        <CheckboxInput label="Previous myocardial infarction" bind:checked={d.history.previousMi} /> Previous
        myocardial infarction
      </label>
      <label>
        <CheckboxInput label="Established heart failure" bind:checked={d.history.heartFailure} /> Established
        heart failure
      </label>
      <label>
        <CheckboxInput label="Valve disease" bind:checked={d.history.valveDisease} /> Valve disease
      </label>
      <label>
        <CheckboxInput label="Arrhythmia" bind:checked={d.history.arrhythmia} /> Arrhythmia
      </label>
      <label>
        <CheckboxInput label="Hypertension" bind:checked={d.history.hypertension} /> Hypertension
      </label>
      <label><CheckboxInput label="Diabetes" bind:checked={d.history.diabetes} /> Diabetes</label>
    </CheckboxGroup>
  </Field>

  <Field label="Current medications" inputId="currentMedications">
    <TextAreaInput
      autoResize
      id="currentMedications"
      label="Current medications"
      rows={3}
      placeholder="Current cardiac and other relevant medications…"
      bind:value={d.history.currentMedications}
    />
  </Field>
</Fieldset>
