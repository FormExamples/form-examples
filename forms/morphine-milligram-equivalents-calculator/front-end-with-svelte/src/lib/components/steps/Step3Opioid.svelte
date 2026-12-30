<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.opioid;
</script>

<Fieldset legend="Step 3 of 4 — Opioid regimen &amp; co-prescribing">
  <p class="hint">
    For risk stratification only; reduce calculated equianalgesic dose by 25–50% for incomplete
    cross-tolerance if rotating opioids.
  </p>

  <Field label="Opioid agent" inputId="opioid-opioidAgent">
    <Select id="opioid-opioidAgent" label="Opioid agent" bind:value={s.opioidAgent}>
      <option value="">— Select —</option>
      <option value="morphine-oral">Oral morphine (mg/day; ×1.0)</option>
      <option value="oxycodone-oral">Oral oxycodone (mg/day; ×1.5)</option>
      <option value="hydromorphone-oral">Oral hydromorphone (mg/day; ×4.0)</option>
      <option value="tramadol-oral">Oral tramadol (mg/day; ×0.1)</option>
      <option value="codeine-oral">Oral codeine (mg/day; ×0.15)</option>
      <option value="fentanyl-patch-mcg-hr">Transdermal fentanyl patch (mcg/hr; ×2.4)</option>
    </Select>
  </Field>

  <Field
    label="Total 24-hour dose (mg/day, or mcg/hr for fentanyl patch)"
    inputId="opioid-dailyDoseAmount"
  >
    <NumberInput
      id="opioid-dailyDoseAmount"
      label="Total 24-hour dose (mg/day, or mcg/hr for fentanyl patch)"
      min={0}
      max={2000}
      step={1}
      bind:value={s.dailyDoseAmount}
    />
  </Field>

  <Field label="Concurrent benzodiazepine or Z-drug co-prescribed?">
    <RadioGroup label="Concurrent benzodiazepine or Z-drug co-prescribed?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="opioid-concurrentBenzodiazepine"
          value="no"
          bind:group={s.concurrentBenzodiazepine}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="opioid-concurrentBenzodiazepine"
          value="yes"
          bind:group={s.concurrentBenzodiazepine}
        />
        Yes — respiratory depression alert
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
