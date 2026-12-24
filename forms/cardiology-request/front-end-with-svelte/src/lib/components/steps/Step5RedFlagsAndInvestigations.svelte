<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { requestStore } from '#lib/stores/result.svelte.js';

  let d = $derived(requestStore.data);
</script>

<Fieldset legend="5. Red Flags and Investigations">
  <p class="hint">
    Acute red flags drive the safety axis and escalate triage. Record investigations already done.
  </p>

  <Field label="Acute red flags">
    <CheckboxGroup label="Acute red flags">
      <label>
        <CheckboxInput
          label="Suspected acute coronary syndrome"
          bind:checked={d.redFlags.suspectedAcs}
        /> Suspected acute coronary syndrome
      </label>
      <label>
        <CheckboxInput label="Exertional syncope" bind:checked={d.redFlags.exertionalSyncope} /> Exertional
        syncope
      </label>
      <label>
        <CheckboxInput
          label="New-onset heart failure"
          bind:checked={d.redFlags.newOnsetHeartFailure}
        /> New-onset heart failure
      </label>
    </CheckboxGroup>
  </Field>

  {#if d.redFlags.suspectedAcs}
    <Alert type="error" heading="Suspected ACS — emergency pathway">
      <p>
        Suspected acute coronary syndrome auto-escalates triage to emergency. Divert to the
        emergency ACS pathway now; do not wait for a routine clinic.
      </p>
    </Alert>
  {:else if d.redFlags.exertionalSyncope || d.redFlags.newOnsetHeartFailure}
    <Alert type="warning" heading="Red flag selected">
      <p>This red flag auto-escalates triage to urgent and sets the safety axis to red-flag.</p>
    </Alert>
  {/if}

  <Field label="Resting ECG">
    <CheckboxGroup label="Resting ECG">
      <label>
        <CheckboxInput label="Resting ECG performed" bind:checked={d.redFlags.ecgDone} /> Resting ECG
        performed
      </label>
    </CheckboxGroup>
  </Field>

  {#if d.redFlags.ecgDone}
    <Field label="ECG findings" inputId="ecgFindings">
      <TextAreaInput
        autoResize
        id="ecgFindings"
        label="ECG findings"
        rows={2}
        placeholder="e.g. Sinus rhythm, no acute ST changes…"
        bind:value={d.redFlags.ecgFindings}
      />
    </Field>
  {/if}

  <Field label="Troponin status" inputId="troponinStatus">
    <Select id="troponinStatus" label="Troponin status" bind:value={d.redFlags.troponinStatus}>
      <option value="">Select…</option>
      <option value="elevated">Elevated</option>
      <option value="normal">Normal</option>
      <option value="not-done">Not done</option>
    </Select>
  </Field>

  <Field label="BNP / NT-proBNP status" inputId="bnpStatus">
    <Select id="bnpStatus" label="BNP / NT-proBNP status" bind:value={d.redFlags.bnpStatus}>
      <option value="">Select…</option>
      <option value="elevated">Elevated</option>
      <option value="normal">Normal</option>
      <option value="not-done">Not done</option>
    </Select>
  </Field>
</Fieldset>
