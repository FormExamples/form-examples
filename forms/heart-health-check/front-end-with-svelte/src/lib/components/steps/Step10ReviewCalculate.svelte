<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';

  const d = assessment.data.reviewCalculate;
</script>

<Fieldset legend="Step 10 \u2014 Review and calculate">
  <p class="hint">Clinician details and final review.</p>

  <div class="field-grid">
    <Field label="Clinician name" inputId="step-10-clinicianName">
      <TextInput id="step-10-clinicianName" label="Clinician name" bind:value={d.clinicianName} />
    </Field>
    <Field label="Review date" inputId="step-10-reviewDate">
      <DateInput id="step-10-reviewDate" label="Review date" bind:value={d.reviewDate} />
    </Field>
  </div>

  <Field label="Clinical notes" inputId="step-10-clinicalNotes">
    <TextAreaInput
      autoResize
      id="step-10-clinicalNotes"
      label="Clinical notes"
      rows={4}
      bind:value={d.clinicalNotes}
    />
  </Field>

  <Field label="AUDIT score" inputId="step-10-auditScore">
    <NumberInput
      id="step-10-auditScore"
      label="AUDIT score"
      min={0}
      max={40}
      bind:value={d.auditScore}
    />
  </Field>

  <Alert type="info" heading="Ready to submit?">
    <p>
      Click "Submit and view report" below for the findings, the flagged issues, and any QRISK3
      inputs still needed. This form does not calculate the 10-year risk or a heart age.
    </p>
  </Alert>
</Fieldset>
