<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.steroid;
</script>

<Fieldset legend="Step 3 of 4 — Systemic corticosteroid regimen">
  <p class="hint">
    Note mineralocorticoid potency differs markedly (hydrocortisone high; dexamethasone negligible —
    fludrocortisone may be needed in primary adrenal insufficiency).
  </p>

  <Field label="Systemic corticosteroid" inputId="steroid-corticosteroidAgent">
    <Select
      id="steroid-corticosteroidAgent"
      label="Systemic corticosteroid"
      bind:value={s.corticosteroidAgent}
    >
      <option value="">— Select —</option>
      <option value="hydrocortisone">Hydrocortisone (20 mg = 5 mg pred)</option>
      <option value="prednisolone">Prednisolone / Prednisone (5 mg = 5 mg pred)</option>
      <option value="methylprednisolone">Methylprednisolone (4 mg = 5 mg pred)</option>
      <option value="dexamethasone">Dexamethasone (0.75 mg = 5 mg pred)</option>
    </Select>
  </Field>

  <Field label="Total daily dose (mg/day)" inputId="steroid-dailyDoseMg">
    <NumberInput
      id="steroid-dailyDoseMg"
      label="Total daily dose (mg/day)"
      min={0.25}
      max={1000}
      step={0.25}
      bind:value={s.dailyDoseMg}
    />
  </Field>

  <Field label="Course duration (weeks)" inputId="steroid-durationWeeks">
    <NumberInput
      id="steroid-durationWeeks"
      label="Course duration (weeks)"
      min={0}
      max={520}
      step={1}
      bind:value={s.durationWeeks}
    />
  </Field>
</Fieldset>
