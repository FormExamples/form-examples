<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import {
    DMFT_MAX,
    countText,
    dmftCategoryText,
    dmftScoreText,
    scoreDMFT
  } from '#lib/engine/utils.js';

  const d = assessment.data.dmftAssessment;

  const result = $derived(scoreDMFT(d));

  const alertType = $derived.by(() => {
    switch (result.dmftCategory) {
      case '':
        return 'info';
      case 'caries-free':
      case 'very-low':
        return 'success';
      case 'low':
      case 'moderate':
        return 'warning';
      default:
        return 'error';
    }
  });
</script>

<Fieldset legend="DMFT Assessment">
  <p class="hint">
    Decayed, Missing, and Filled Teeth index. Count permanent teeth without the third molars
    (maximum {DMFT_MAX}).
  </p>

  <div class="field-grid field-grid-3">
    <Field label="Decayed Teeth (D)" inputId="decayedTeeth">
      <NumberInput
        id="decayedTeeth"
        label="Decayed Teeth"
        min={0}
        max={DMFT_MAX}
        bind:value={d.decayedTeeth}
      />
    </Field>
    <Field label="Missing Teeth (M)" inputId="missingTeeth">
      <NumberInput
        id="missingTeeth"
        label="Missing Teeth"
        min={0}
        max={DMFT_MAX}
        bind:value={d.missingTeeth}
      />
    </Field>
    <Field label="Filled Teeth (F)" inputId="filledTeeth">
      <NumberInput
        id="filledTeeth"
        label="Filled Teeth"
        min={0}
        max={DMFT_MAX}
        bind:value={d.filledTeeth}
      />
    </Field>
  </div>

  <Alert
    type={alertType}
    heading={`DMFT Score: ${dmftScoreText(result)} (${dmftCategoryText(result.dmftCategory, result.provisional)})`}
  >
    <p>
      D = {countText(d.decayedTeeth)} + M = {countText(d.missingTeeth)} + F = {countText(
        d.filledTeeth
      )}
    </p>
  </Alert>

  <Field label="Tooth chart notes" inputId="toothChartNotes">
    <TextAreaInput
      autoResize
      id="toothChartNotes"
      label="Tooth chart notes"
      rows={4}
      bind:value={d.toothChartNotes}
    />
  </Field>
</Fieldset>

<style>
  .field-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  .field-grid.field-grid-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (max-width: 640px) {
    .field-grid,
    .field-grid.field-grid-3 {
      grid-template-columns: 1fr;
    }
  }
</style>
