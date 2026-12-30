<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.cbc;
</script>

<Fieldset legend="Step 3 of 4 — FBC differential &amp; fever status">
  <p class="hint">
    Do NOT wait for neutrophil count to give IV antibiotics in an unwell post-chemotherapy patient
    with suspected neutropenic sepsis (NICE CG151).
  </p>

  <Field label="Total white blood cell count (×10⁹/L)" inputId="cbc-wbc10e9L">
    <NumberInput
      id="cbc-wbc10e9L"
      label="Total white blood cell count (×10⁹/L)"
      min={0}
      max={200}
      step={0.1}
      bind:value={s.wbc10e9L}
    />
  </Field>

  <Field label="Segmented / mature neutrophils (%)" inputId="cbc-segmentedNeutrophilsPct">
    <NumberInput
      id="cbc-segmentedNeutrophilsPct"
      label="Segmented / mature neutrophils (%)"
      min={0}
      max={100}
      step={1}
      bind:value={s.segmentedNeutrophilsPct}
    />
  </Field>

  <Field label="Band / immature neutrophils (%; enter 0 if not reported)" inputId="cbc-bandsPct">
    <NumberInput
      id="cbc-bandsPct"
      label="Band / immature neutrophils (%; enter 0 if not reported)"
      min={0}
      max={100}
      step={1}
      bind:value={s.bandsPct}
    />
  </Field>

  <Field label="Fever (&gt;= 38.0 °C) or clinical signs of sepsis?">
    <RadioGroup label="Fever (&gt;= 38.0 °C) or clinical signs of sepsis?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cbc-febrileOrUnwell"
          value="no"
          bind:group={s.febrileOrUnwell}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cbc-febrileOrUnwell"
          value="yes"
          bind:group={s.febrileOrUnwell}
        />
        Yes — urgent sepsis pathway
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
