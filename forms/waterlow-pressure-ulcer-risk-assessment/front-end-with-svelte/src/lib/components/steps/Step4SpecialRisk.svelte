<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateWaterlowGrade } from '#lib/engine/waterlow-grader.js';
  import { options, pointsColor } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import MultipleChoiceField from './MultipleChoiceField.svelte';
  import { MULTIPLE_CHOICE_FIELDS } from '#lib/engine/waterlow-rules.js';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.special as unknown as Record<string, string>;
  // The same section, for the categories that hold a list of options.
  const lists = assessment.data.special as unknown as Record<string, string[]>;

  const fields: { field: string; label: string }[] = [
    { field: 'tissueMalnutrition', label: 'Tissue malnutrition' },
    { field: 'neurologicalDeficit', label: 'Neurological deficit' },
    { field: 'majorSurgeryTrauma', label: 'Major surgery or trauma' },
    { field: 'medication', label: 'Medication' }
  ];

  const yesNo = [
    { value: 'no', label: 'No' },
    { value: 'yes', label: 'Yes' }
  ];

  // Special-risk subtotal = tissue malnutrition + neurological + surgery + medication.
  const subtotal = $derived.by(() => {
    const g = calculateWaterlowGrade(assessment.data);
    return (
      g.tissueMalnutritionPoints +
      g.neurologicalDeficitPoints +
      g.majorSurgeryTraumaPoints +
      g.medicationPoints
    );
  });
</script>

<Fieldset legend="Step 4 of 5 — Special-risk groups">
  <p class="hint">
    Several options can apply in tissue malnutrition and surgery. Then record whether pressure
    damage is already present.
  </p>

  {#each fields as f (f.field)}
    {#if MULTIPLE_CHOICE_FIELDS.includes(f.field)}
      <MultipleChoiceField field={f.field} label={f.label} bind:value={lists[f.field]} />
    {:else}
      <Field label={f.label} inputId={`special-${f.field}`}>
        <Select id={`special-${f.field}`} label={f.label} bind:value={s[f.field]}>
          <option value="">— Select —</option>
          {#each options[f.field] as opt (opt.value)}
            <option value={opt.value}>{opt.label}</option>
          {/each}
        </Select>
      </Field>
    {/if}
  {/each}

  <Field
    label="Existing pressure damage?"
    description="Discoloured or broken skin, or a recorded pressure ulcer. Does not add points but raises a red flag."
  >
    <RadioGroup label="Existing pressure damage?">
      {#each yesNo as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="special-existingPressureDamage"
            value={opt.value}
            bind:group={s.existingPressureDamage}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  <Field label="Special-risk subtotal">
    <span
      class="inline-block rounded-full border px-3 py-1 text-sm font-bold {pointsColor(subtotal)}"
    >
      {subtotal} point{subtotal === 1 ? '' : 's'}
    </span>
  </Field>
</Fieldset>
