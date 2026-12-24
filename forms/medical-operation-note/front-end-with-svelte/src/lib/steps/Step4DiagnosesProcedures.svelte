<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
</script>

<Fieldset legend="Step 4 — Diagnoses and procedures">
  <div class="field-grid">
    <Field label="Pre-operative diagnosis">
      <TextInput
        label="Pre-operative diagnosis"
        bind:value={store.data.diagnoses.preOperativeDiagnosis}
      />
    </Field>
    <Field label="Post-operative diagnosis">
      <TextInput
        label="Post-operative diagnosis"
        bind:value={store.data.diagnoses.postOperativeDiagnosis}
      />
    </Field>
    <Field label="Planned procedure(s)" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Planned procedure(s)"
        rows={2}
        bind:value={store.data.diagnoses.plannedProcedure}
      />
    </Field>
    <Field
      label="Procedure(s) actually performed"
      class="field-span-2"
      inputId="step-4-procedure-performed"
      error={store.errors['step-4-procedure-performed']}
    >
      <TextAreaInput
        autoResize
        id="step-4-procedure-performed"
        label="Procedure(s) actually performed"
        rows={3}
        bind:value={store.data.diagnoses.procedurePerformed}
        aria-invalid={store.errors['step-4-procedure-performed'] ? 'true' : undefined}
      />
    </Field>
    <Field label="OPCS-4 codes (comma separated)">
      <TextInput
        label="OPCS-4 codes (comma separated)"
        bind:value={store.data.diagnoses.opcs4Codes}
      />
    </Field>
    <Field label="Urgency (NCEPOD)">
      <Select label="Urgency (NCEPOD)" bind:value={store.data.diagnoses.urgency}>
        <option value="">—</option><option value="elective">Elective (NCEPOD 4)</option><option
          value="scheduled"
        >
          Scheduled (NCEPOD 3)
        </option><option value="urgent">Urgent (NCEPOD 2)</option><option value="immediate">
          Immediate (NCEPOD 1)
        </option>
      </Select>
    </Field>
    <Field label="Laterality">
      <Select label="Laterality" bind:value={store.data.diagnoses.laterality}>
        <option value="">—</option><option value="left">Left</option><option value="right">
          Right
        </option><option value="bilateral">Bilateral</option><option value="midline">
          Midline
        </option><option value="na">N/A</option>
      </Select>
    </Field>
    <Field label="Indication" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Indication"
        rows={2}
        bind:value={store.data.diagnoses.indication}
      />
    </Field>
  </div>
</Fieldset>
