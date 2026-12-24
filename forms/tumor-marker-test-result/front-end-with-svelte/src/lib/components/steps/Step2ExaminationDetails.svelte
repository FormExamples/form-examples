<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="2. Specimen & Context">
  <p class="hint">Specimen condition, clinical history, and any known cancer site.</p>

  <Field label="Specimen condition" inputId="specimenCondition">
    <Select id="specimenCondition" label="Specimen condition" bind:value={d.specimenCondition}>
      <option value="">Select…</option>
      <option value="satisfactory">Satisfactory</option>
      <option value="haemolysed">Haemolysed</option>
      <option value="lipaemic">Lipaemic</option>
      <option value="insufficient">Insufficient</option>
    </Select>
  </Field>

  <Field label="Known cancer site" inputId="knownCancerSite">
    <TextInput
      id="knownCancerSite"
      label="Known cancer site"
      placeholder="e.g. ovary, testis, colorectal"
      bind:value={d.knownCancerSite}
    />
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
</Fieldset>
