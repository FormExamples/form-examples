<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const i = assessment.data.injuries;
</script>

<Fieldset legend="Step 7 of 11 — Injuries and status epilepticus">
  <p class="hint">Seizure-related harm since the last review.</p>

  <Field
    label="Status epilepticus since last review"
    description="Yes classifies control as uncontrolled and raises a high-priority flag."
    inputId="injuries-statusEpilepticus"
  >
    <Select
      id="injuries-statusEpilepticus"
      aria-describedby="injuries-statusEpilepticus-desc"
      label="Status epilepticus since last review"
      bind:value={i.statusEpilepticus}
    >
      <option value="">— Select —</option>
      <option value="yes">Yes</option>
      <option value="no">No</option>
    </Select>
  </Field>

  <Field label="Seizure-related injury since last review" inputId="injuries-seizureInjury">
    <Select
      id="injuries-seizureInjury"
      label="Seizure-related injury since last review"
      bind:value={i.seizureInjury}
    >
      <option value="">— Select —</option>
      <option value="yes">Yes</option>
      <option value="no">No</option>
    </Select>
  </Field>
</Fieldset>
