<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { requestStore } from '#lib/stores/result.svelte.js';

  const d = requestStore.data.symptoms;
</script>

<Fieldset legend="4. Symptoms and Imaging">
  <p class="hint">
    Respiratory symptoms drive the cancer-pathway urgency axis. Record any supporting imaging.
  </p>

  <Field label="Symptoms present">
    <CheckboxGroup label="Symptoms present">
      <label>
        <CheckboxInput label="Haemoptysis" bind:checked={d.symptomHaemoptysis} /> Haemoptysis
      </label>
      <label><CheckboxInput label="Cough" bind:checked={d.symptomCough} /> Cough</label>
      <label>
        <CheckboxInput label="Breathlessness" bind:checked={d.symptomBreathlessness} /> Breathlessness
      </label>
      <label>
        <CheckboxInput label="Weight loss" bind:checked={d.symptomWeightLoss} /> Unexplained weight loss
      </label>
    </CheckboxGroup>
  </Field>

  {#if d.symptomHaemoptysis}
    <Field
      label="Haemoptysis severity"
      inputId="haemoptysisSeverity"
      description="Massive haemoptysis auto-escalates triage to emergency."
    >
      <Select
        id="haemoptysisSeverity"
        aria-describedby="haemoptysisSeverity-desc"
        label="Haemoptysis severity"
        bind:value={d.haemoptysisSeverity}
      >
        <option value="">Select…</option>
        <option value="mild">Mild</option>
        <option value="moderate">Moderate</option>
        <option value="massive">Massive</option>
      </Select>
    </Field>

    {#if d.haemoptysisSeverity === 'massive'}
      <Alert type="error" heading="Massive haemoptysis — emergency">
        <p>
          Massive haemoptysis is a life-threatening airway emergency and auto-escalates triage to
          emergency. Arrange immediate assessment with airway protection.
        </p>
      </Alert>
    {/if}
  {/if}

  <Field
    label="Imaging findings"
    inputId="imagingFindings"
    description="Recent chest x-ray / CT findings."
  >
    <TextAreaInput
      autoResize
      id="imagingFindings"
      aria-describedby="imagingFindings-desc"
      label="Imaging findings"
      rows={3}
      placeholder="e.g. CT chest: 3.5 cm right hilar mass; subcarinal nodes…"
      bind:value={d.imagingFindings}
    />
  </Field>
</Fieldset>
