<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import LiveStatus from '#lib/components/LiveStatus.svelte';

  const n = assessment.data.note;
</script>

<Fieldset legend="Step 7 of 7 — Summary and sign-off">
  <p class="hint">
    The computed status and counts, plus a free-text clinical note. Submit to generate the full
    report.
  </p>

  <Field label="Reconciliation summary">
    <LiveStatus />
  </Field>

  <Field label="Clinical note and sign-off" inputId="note-clinicalNote">
    <TextAreaInput
      autoResize
      id="note-clinicalNote"
      label="Clinical note and sign-off"
      rows={4}
      placeholder="Free-text note: outstanding actions, escalation, and sign-off."
      bind:value={n.clinicalNote}
    />
  </Field>
</Fieldset>
