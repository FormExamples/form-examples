<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data;
</script>

<Fieldset legend="Step 1 of 4 — Report identification">
  <p class="hint">Link to the originating endoscopy request and record dates and report status.</p>

  <Field label="Originating request reference" inputId="report-originatingRequestReference">
    <TextInput
      id="report-originatingRequestReference"
      label="Originating request reference"
      placeholder="e.g. END-REQ-2026-001"
      bind:value={s.originatingRequestReference}
    />
  </Field>

  <Field label="Report status" required inputId="report-reportStatus">
    <Select id="report-reportStatus" label="Report status" required bind:value={s.reportStatus}>
      <option value="">— Select —</option>
      <option value="preliminary">Preliminary</option>
      <option value="final">Final</option>
      <option value="amended">Amended</option>
      <option value="cancelled">Cancelled</option>
    </Select>
  </Field>

  <Field label="Date performed" inputId="report-performedDate">
    <TextInput
      id="report-performedDate"
      label="Date performed"
      type="date"
      class="date-input"
      bind:value={s.performedDate}
    />
  </Field>

  <Field label="Date reported" inputId="report-reportedDate">
    <TextInput
      id="report-reportedDate"
      label="Date reported"
      type="date"
      class="date-input"
      bind:value={s.reportedDate}
    />
  </Field>
</Fieldset>
