<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateWaterlowGrade } from '#lib/engine/waterlow-grader.js';
  import { options, pointsColor } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import MultipleChoiceField from './MultipleChoiceField.svelte';
  import { MULTIPLE_CHOICE_FIELDS } from '#lib/engine/waterlow-rules.js';

  const s = assessment.data.core as unknown as Record<string, string>;
  // The same section, for the categories that hold a list of options.
  const lists = assessment.data.core as unknown as Record<string, string[]>;
  const n = assessment.data.nutrition;

  const fields: { field: string; label: string }[] = [
    { field: 'buildWeightForHeight', label: 'Build / weight for height' },
    { field: 'skinType', label: 'Skin type / visual risk' },
    { field: 'continence', label: 'Continence' },
    { field: 'mobility', label: 'Mobility' }
  ];

  // Core subtotal = build + skin + continence + mobility + nutrition (sex and age are scored
  // on the identification step).
  const subtotal = $derived.by(() => {
    const g = calculateWaterlowGrade(assessment.data);
    return g.buildPoints + g.skinPoints + g.continencePoints + g.mobilityPoints + g.nutritionPoints;
  });
</script>

<Fieldset legend="Step 3 of 5 — Core risk categories">
  <p class="hint">Several skin and mobility options can apply. Higher points mean higher risk.</p>

  {#each fields as f (f.field)}
    {#if MULTIPLE_CHOICE_FIELDS.includes(f.field)}
      <MultipleChoiceField field={f.field} label={f.label} bind:value={lists[f.field]} />
    {:else}
      <Field label={f.label} inputId={`core-${f.field}`}>
        <Select id={`core-${f.field}`} label={f.label} bind:value={s[f.field]}>
          <option value="">— Select —</option>
          {#each options[f.field] as opt (opt.value)}
            <option value={opt.value}>{opt.label}</option>
          {/each}
        </Select>
      </Field>
    {/if}
  {/each}

  <Field label="Has the patient lost weight recently?" inputId="nutrition-recentWeightLoss">
    <Select
      id="nutrition-recentWeightLoss"
      label="Has the patient lost weight recently?"
      bind:value={n.recentWeightLoss}
    >
      <option value="">— Select —</option>
      {#each options.recentWeightLoss as opt (opt.value)}
        <option value={opt.value}>{opt.label}</option>
      {/each}
    </Select>
  </Field>

  {#if n.recentWeightLoss === 'yes'}
    <Field label="Weight lost" inputId="nutrition-weightLossAmount">
      <Select id="nutrition-weightLossAmount" label="Weight lost" bind:value={n.weightLossAmount}>
        <option value="">— Select —</option>
        {#each options.weightLossAmount as opt (opt.value)}
          <option value={opt.value}>{opt.label}</option>
        {/each}
      </Select>
    </Field>
  {/if}

  <Field
    label="Is the patient eating poorly, or lacking appetite?"
    inputId="nutrition-eatingPoorly"
  >
    <Select
      id="nutrition-eatingPoorly"
      label="Is the patient eating poorly, or lacking appetite?"
      bind:value={n.eatingPoorly}
    >
      <option value="">— Select —</option>
      {#each options.eatingPoorly as opt (opt.value)}
        <option value={opt.value}>{opt.label}</option>
      {/each}
    </Select>
  </Field>

  <Field label="Core subtotal">
    <span
      class="inline-block rounded-full border px-3 py-1 text-sm font-bold {pointsColor(subtotal)}"
    >
      {subtotal} point{subtotal === 1 ? '' : 's'}
    </span>
  </Field>
</Fieldset>
