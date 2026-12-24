<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { triage } from '#lib/engine/ed-triage-grader.js';
  import {
    completenessNote,
    news2Text,
    priorityLevelColor,
    priorityText,
    targetText
  } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Badge from '#lib/components/ui/Badge.svelte';

  const n = assessment.data.note;
  const result = $derived(triage(assessment.data));
</script>

<Fieldset legend="Step 8 of 8 — Triage note and sign-off">
  <p class="hint">
    Live Manchester Triage System priority level and a free-text triage note. Submit to generate the
    full report.
  </p>

  <Field label="Live triage priority">
    <span class="inline-flex flex-wrap items-center gap-3">
      <Badge label={priorityText(result)} colorClass={priorityLevelColor(result.priorityLevel)} />
      <span class="text-sm text-base-content/80">{targetText(result)}</span>
      <span class="text-sm text-base-content/60">Supporting NEWS2: {news2Text(result)}</span>
    </span>
  </Field>

  {#if completenessNote(result)}
    <p class="hint">{completenessNote(result)}</p>
  {/if}

  <Field label="Triage note" inputId="note-clinicalNotes">
    <TextAreaInput
      autoResize
      id="note-clinicalNotes"
      label="Triage note"
      rows={4}
      placeholder="Free-text triage note: context, decisions, and any escalation already actioned."
      bind:value={n.clinicalNotes}
    />
  </Field>
</Fieldset>
