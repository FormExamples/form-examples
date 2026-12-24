<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.triage;
</script>

<Fieldset legend="5. Triage and Submit">
  <p class="hint">
    Requested urgency, setting, and notes. Submit to compute the four-axis grade and flags.
  </p>

  <Field label="Requested urgency" inputId="urgency" required>
    <Select id="urgency" label="Requested urgency" bind:value={d.urgency} required>
      <option value="">— Select —</option>
      <option value="routine">Routine</option>
      <option value="urgent">Urgent</option>
      <option value="two-week-wait">Two-week-wait (suspected cancer)</option>
    </Select>
  </Field>

  <Field label="Requested-by date" inputId="requestedByDate">
    <DateInput id="requestedByDate" label="Requested-by date" bind:value={d.requestedByDate} />
  </Field>

  <Field label="Care setting" inputId="setting">
    <Select id="setting" label="Care setting" bind:value={d.setting}>
      <option value="">— Select —</option>
      <option value="outpatient">Outpatient</option>
      <option value="inpatient">Inpatient</option>
      <option value="community">Community</option>
      <option value="emergency">Emergency</option>
    </Select>
  </Field>

  <Field label="Notes" inputId="notes">
    <TextAreaInput autoResize id="notes" label="Notes" rows={3} bind:value={d.notes} />
  </Field>
</Fieldset>
