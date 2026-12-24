<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="5. Sensitivities & Resistance">
  <p class="hint">Antibiotic susceptibilities, key resistance markers, and specialised tests.</p>

  <Field label="Antibiotic sensitivities" inputId="antibioticSensitivities">
    <TextAreaInput
      autoResize
      id="antibioticSensitivities"
      label="Antibiotic sensitivities"
      rows={4}
      placeholder="Susceptibility results per agent (sensitive / resistant)…"
      bind:value={d.antibioticSensitivities}
    />
  </Field>

  <Field label="Resistance markers">
    <CheckboxGroup label="Resistance markers">
      <label><CheckboxInput label="MRSA" bind:checked={d.resistanceMrsa} /> MRSA</label>
      <label><CheckboxInput label="ESBL" bind:checked={d.resistanceEsbl} /> ESBL</label>
      <label><CheckboxInput label="CPE" bind:checked={d.resistanceCpe} /> CPE</label>
    </CheckboxGroup>
  </Field>

  <Field label="C. difficile toxin" inputId="cDifficileToxin">
    <Select id="cDifficileToxin" label="C. difficile toxin" bind:value={d.cDifficileToxin}>
      <option value="">Select…</option>
      <option value="positive">Positive</option>
      <option value="negative">Negative</option>
      <option value="not-tested">Not tested</option>
    </Select>
  </Field>

  <Field label="Acid-fast bacilli (AFB / TB)" inputId="acidFastBacilli">
    <Select
      id="acidFastBacilli"
      label="Acid-fast bacilli (AFB / TB)"
      bind:value={d.acidFastBacilli}
    >
      <option value="">Select…</option>
      <option value="positive">Positive</option>
      <option value="negative">Negative</option>
      <option value="not-tested">Not tested</option>
    </Select>
  </Field>

  <Field label="PCR / molecular result" inputId="pcrResult">
    <TextAreaInput
      autoResize
      id="pcrResult"
      label="PCR / molecular result"
      rows={3}
      placeholder="Molecular / PCR test result narrative…"
      bind:value={d.pcrResult}
    />
  </Field>

  {#if d.resistanceCpe}
    <Alert type="error" heading="CPE selected">
      <p>
        A carbapenemase-producing Enterobacterales (CPE) isolate auto-escalates the follow-up
        urgency to a critical alert. Ensure the result is communicated and IPC is notified on
        sign-off.
      </p>
    </Alert>
  {/if}
</Fieldset>
