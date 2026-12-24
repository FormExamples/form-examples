<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { CheckboxInput, DateInput, TextInput } from '@lilydesignsystem/svelte-headless';

  const ack = assessment.data.acknowledgment;

  // Auto-populate today's date if not yet set
  if (!ack.date) {
    ack.date = new Date().toISOString().slice(0, 10);
  }
</script>

<Fieldset legend="Acknowledgment &amp; Signature">
  <p class="hint">Please confirm you have read and understood the privacy notice.</p>

  <Field label="I have read and agree to the privacy notice" required inputId="checked">
    <label class="checkbox-row">
      <CheckboxInput
        id="checked"
        label="I have read, understand, and agree to the above privacy notice."
        required
        bind:checked={ack.checked}
      />
      <span>
        I have read, understand, and agree to the above privacy notice. I understand how my personal
        information will be used for medical research, service planning, and quality of care
        purposes.
      </span>
    </label>
  </Field>

  <Field label="Full Name" required inputId="patientName">
    <TextInput
      id="patientName"
      label="Full Name"
      placeholder="Type your full name"
      required
      bind:value={ack.patientName}
    />
  </Field>

  <Field label="Today's Date" required inputId="date">
    <DateInput id="date" label="Today's Date" required bind:value={ack.date} />
  </Field>
</Fieldset>

<style>
  .checkbox-row {
    display: flex;
    gap: 0.625rem;
    align-items: flex-start;
    padding: 0.625rem 0.75rem;
    background: var(--color-surface);
    border: 1px solid var(--color-border-strong);
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.9375rem;
    color: var(--color-text);
  }
  .checkbox-row :global(.checkbox-input) {
    margin-top: 0.25rem;
    flex-shrink: 0;
  }
</style>
