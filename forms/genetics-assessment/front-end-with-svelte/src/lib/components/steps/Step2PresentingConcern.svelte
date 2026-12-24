<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const d = assessment.data.presentingConcern;
</script>

<Fieldset legend="Presenting Concern">
  <p class="hint">Why is the patient being seen in genetics today?</p>

  <Field label="Chief concern (in patient's own words)" inputId="chiefConcern">
    <TextAreaInput
      autoResize
      id="chiefConcern"
      label="Chief concern"
      rows={2}
      placeholder="e.g. &quot;My mother had ovarian cancer at 47 and I want to know my risk.&quot;"
      bind:value={d.chiefConcern}
    />
  </Field>

  <Field label="Reason for referral (clinician)" inputId="referralReason">
    <TextAreaInput
      autoResize
      id="referralReason"
      label="Reason for referral"
      rows={2}
      bind:value={d.referralReason}
    />
  </Field>

  <div class="field-grid">
    <Field label="Referring clinician" inputId="referringClinician">
      <TextInput
        id="referringClinician"
        label="Referring clinician"
        bind:value={d.referringClinician}
      />
    </Field>
    <Field label="Urgency" inputId="urgency">
      <Select id="urgency" label="Urgency" bind:value={d.urgency}>
        <option value="">— Select —</option>
        <option value="routine">Routine</option>
        <option value="soon">Soon (within 6 weeks)</option>
        <option value="urgent">Urgent (within 2 weeks)</option>
      </Select>
    </Field>
  </div>

  <Field
    label="Suspected syndrome (if any)"
    description="Leave blank if no syndrome is currently suspected."
    inputId="suspectedSyndrome"
  >
    <TextInput
      id="suspectedSyndrome"
      aria-describedby="suspectedSyndrome-desc"
      label="Suspected syndrome"
      placeholder="e.g. HBOC, Lynch, Li-Fraumeni, FAP, etc."
      bind:value={d.suspectedSyndrome}
    />
  </Field>
</Fieldset>

<style>
  .field-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  @media (max-width: 640px) {
    .field-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
