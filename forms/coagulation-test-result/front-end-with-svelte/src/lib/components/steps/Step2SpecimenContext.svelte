<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import {
    CheckboxGroup,
    CheckboxInput,
    TextAreaInput,
    TextInput
  } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="2. Specimen & Context">
  <p class="hint">Pre-analytical specimen condition, clinical history, and anticoagulant status.</p>

  <Field label="Specimen condition" inputId="specimenCondition">
    <Select id="specimenCondition" label="Specimen condition" bind:value={d.specimenCondition}>
      <option value="">Select…</option>
      <option value="satisfactory">Satisfactory</option>
      <option value="clotted">Clotted</option>
      <option value="underfilled">Underfilled</option>
      <option value="haemolysed">Haemolysed</option>
      <option value="insufficient">Insufficient</option>
    </Select>
  </Field>

  <Field label="Clinical history" inputId="clinicalHistory">
    <TextAreaInput
      autoResize
      id="clinicalHistory"
      label="Clinical history"
      rows={3}
      placeholder="Clinical history and the question the test was performed to answer…"
      bind:value={d.clinicalHistory}
    />
  </Field>

  <Field label="Anticoagulant status">
    <CheckboxGroup label="Anticoagulant status">
      <label>
        <CheckboxInput label="Patient on anticoagulant therapy" bind:checked={d.onAnticoagulant} />
        Patient on anticoagulant therapy
      </label>
    </CheckboxGroup>
  </Field>

  {#if d.onAnticoagulant}
    <Field label="Anticoagulant agent" inputId="anticoagulantAgent">
      <TextInput
        id="anticoagulantAgent"
        label="Anticoagulant agent"
        placeholder="e.g. warfarin, LMWH, apixaban, rivaroxaban, dabigatran"
        bind:value={d.anticoagulantAgent}
      />
    </Field>
  {/if}
</Fieldset>
