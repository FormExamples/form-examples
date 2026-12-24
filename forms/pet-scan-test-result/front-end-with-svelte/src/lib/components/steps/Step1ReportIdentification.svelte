<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="1. Report Identification">
  <p class="hint">
    Who authored the report, the originating request, the scan type, and key dates.
  </p>

  <Field label="Reporting clinician" inputId="reportingClinician" required>
    <TextInput
      id="reportingClinician"
      label="Reporting clinician"
      placeholder="e.g. Dr A Nuclear-Medicine"
      bind:value={d.reportingClinician}
      required
    />
  </Field>

  <Field label="Originating request reference" inputId="originatingRequestReference">
    <TextInput
      id="originatingRequestReference"
      label="Originating request reference"
      placeholder="e.g. REQ-2001"
      bind:value={d.originatingRequestReference}
    />
  </Field>

  <Field label="Scan type" inputId="scanType" required>
    <Select id="scanType" label="Scan type" bind:value={d.scanType} required>
      <option value="">Select…</option>
      <option value="fdg-pet-ct">FDG PET-CT</option>
      <option value="psma-pet">PSMA PET</option>
      <option value="dotatate-pet">DOTATATE PET</option>
      <option value="amyloid-pet">Amyloid PET</option>
      <option value="cardiac-pet">Cardiac PET</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Report status" inputId="reportStatus" required>
    <Select id="reportStatus" label="Report status" bind:value={d.reportStatus} required>
      <option value="">Select…</option>
      <option value="preliminary">Preliminary</option>
      <option value="final">Final</option>
      <option value="amended">Amended</option>
      <option value="cancelled">Cancelled</option>
    </Select>
  </Field>

  <Field label="Performed date" inputId="performedDate">
    <DateInput id="performedDate" label="Performed date" bind:value={d.performedDate} />
  </Field>

  <Field label="Reported date" inputId="reportedDate">
    <DateInput id="reportedDate" label="Reported date" bind:value={d.reportedDate} />
  </Field>
</Fieldset>
