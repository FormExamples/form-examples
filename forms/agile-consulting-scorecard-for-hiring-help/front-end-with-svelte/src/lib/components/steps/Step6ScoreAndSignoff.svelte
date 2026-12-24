<script lang="ts">
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { Panel, TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import Badge from '#lib/components/ui/Badge.svelte';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { bandColor, bandText, recommendationCopy, scoreText } from '#lib/engine/utils.js';

  const d = $state(assessment.data);
  const grade = $derived(assessment.grade);
  const bandClass = $derived(bandColor(grade.computedBand));
  const overrideIncomplete = $derived(
    d.signoff.override !== '' &&
      (d.signoff.overrideReason.trim() === '' || d.signoff.signedBy.trim() === '')
  );
</script>

<Fieldset legend="6. Score &amp; sign-off">
  <Panel label="Computed readiness score" class="score-panel">
    <div class="score-grid">
      <div class="score-cell">
        <div class="score-number">{scoreText(grade.scoreTotal, grade.missingItems)}</div>
        <div class="score-caption">/ 16 total</div>
      </div>
      <div class="score-cell">
        <div class="score-number">{grade.manifestoSubtotal}</div>
        <div class="score-caption">/ 4 manifesto</div>
      </div>
      <div class="score-cell">
        <div class="score-number">{grade.principlesSubtotal}</div>
        <div class="score-caption">/ 12 principles</div>
      </div>
    </div>

    <div class="score-band">
      <Badge label={bandText(grade.computedBand, grade.provisional)} color={bandClass} />
      <span class="score-recommendation">
        {recommendationCopy(grade.computedBand, grade.recommendation)}
      </span>
    </div>
  </Panel>

  {#if grade.additionalFlags.length > 0}
    <Alert type="warning" heading="Readiness flags">
      <ul class="flag-list">
        {#each grade.additionalFlags as flag (flag.flagId)}
          <li>
            <strong>{flag.category}</strong>
            <span class="flag-priority">({flag.priority})</span>
            <div>{flag.description}</div>
            <div class="flag-action"><strong>Suggested action:</strong> {flag.suggestedAction}</div>
          </li>
        {/each}
      </ul>
    </Alert>
  {/if}

  <Field
    label="Override band (optional)"
    inputId="override"
    description="An override needs a reason and a name. Both bands are then shown."
  >
    <Select
      id="override"
      aria-describedby="override-desc"
      label="Override band (optional)"
      bind:value={d.signoff.override}
    >
      <option value="">Use the computed band</option>
      <option value="low">Low</option>
      <option value="borderline">Borderline</option>
      <option value="medium">Medium</option>
      <option value="high">High</option>
    </Select>
  </Field>

  <Field label="Override reason" inputId="overrideReason">
    <TextAreaInput
      autoResize
      id="overrideReason"
      label="Override reason"
      rows={2}
      bind:value={d.signoff.overrideReason}
    />
  </Field>

  {#if overrideIncomplete}
    <p class="hint">The override is not used until it has a reason and a name.</p>
  {/if}

  <Field
    label="Signed by"
    inputId="signedBy"
    description="Enter your name to sign off this scorecard."
  >
    <TextInput
      id="signedBy"
      aria-describedby="signedBy-desc"
      label="Signed by"
      placeholder="Your name"
      bind:value={d.signoff.signedBy}
    />
  </Field>
</Fieldset>

<style>
  .score-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.75rem;
    text-align: center;
  }
  .score-cell {
    border: 1px solid var(--color-base-300, currentColor);
    border-radius: 0.375rem;
    padding: 0.75rem;
  }
  .score-number {
    font-size: 1.875rem;
    font-weight: 700;
    line-height: 1;
  }
  .score-caption {
    font-size: 0.75rem;
    opacity: 0.7;
    margin-top: 0.25rem;
  }
  .score-band {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-top: 1rem;
    flex-wrap: wrap;
  }
  .score-recommendation {
    font-size: 0.875rem;
    opacity: 0.85;
  }
  .flag-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.5rem;
  }
  .flag-priority {
    font-size: 0.75rem;
    opacity: 0.7;
  }
  .flag-action {
    font-size: 0.75rem;
    opacity: 0.8;
    margin-top: 0.25rem;
  }
</style>
