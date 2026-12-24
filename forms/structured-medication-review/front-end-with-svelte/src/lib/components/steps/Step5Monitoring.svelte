<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const m = assessment.data.monitoring;
</script>

<Fieldset legend="Step 5 of 8 — Monitoring">
  <p class="hint">Blood tests and other monitoring due or overdue for the patient's medicines.</p>

  <Field
    label="Monitoring due / outstanding"
    required
    description="Required for a complete review."
    inputId="monitoring-monitoringDue"
  >
    <TextAreaInput
      autoResize
      id="monitoring-monitoringDue"
      aria-describedby="monitoring-monitoringDue-desc"
      label="Monitoring due / outstanding"
      rows={3}
      placeholder="e.g. U&amp;Es for ACE inhibitor, INR for warfarin, annual lithium level"
      bind:value={m.monitoringDue}
    />
  </Field>

  <Field
    label="Number of overdue monitoring items"
    description="One or more overdue items raises a monitoring flag."
    inputId="monitoring-overdueMonitoringCount"
  >
    <NumberInput
      id="monitoring-overdueMonitoringCount"
      aria-describedby="monitoring-overdueMonitoringCount-desc"
      label="Number of overdue monitoring items"
      min={0}
      max={50}
      step={1}
      bind:value={m.overdueMonitoringCount}
    />
  </Field>
</Fieldset>
