<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = $state(resultStore.data);
</script>

<Fieldset legend="1. Report Identification">
  <p class="hint">
    Who authored the report, the originating request, the performed test type, and key dates.
  </p>

  <Field label="Reporting clinician" inputId="reportingClinician" required>
    <TextInput
      id="reportingClinician"
      label="Reporting clinician"
      placeholder="e.g. Dr A Allergist"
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

  <Field label="Test type" inputId="testType" required>
    <Select id="testType" label="Test type" bind:value={d.testType} required>
      <option value="">Select…</option>
      <option value="skin-prick-test">Skin-prick test</option>
      <option value="intradermal-test">Intradermal test</option>
      <option value="patch-test">Patch test</option>
      <option value="specific-ige-blood">Specific-IgE blood</option>
      <option value="drug-provocation-challenge">Drug-provocation challenge</option>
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
