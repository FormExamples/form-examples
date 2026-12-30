<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.ecg;
</script>

<Fieldset legend="Step 3 of 4 — ECG QT &amp; rate inputs">
  <p class="hint">Enter manually verified QT interval (ms) and ventricular heart rate (bpm).</p>

  <Field label="Measured QT interval (ms)" inputId="ecg-qtMs">
    <NumberInput
      id="ecg-qtMs"
      label="Measured QT interval (ms)"
      min={200}
      max={800}
      step={1}
      bind:value={s.qtMs}
    />
  </Field>

  <Field label="Heart rate (bpm)" inputId="ecg-heartRateBpm">
    <NumberInput
      id="ecg-heartRateBpm"
      label="Heart rate (bpm)"
      min={25}
      max={250}
      step={1}
      bind:value={s.heartRateBpm}
    />
  </Field>

  <Field label="Patient sex (sex-specific upper limit)">
    <RadioGroup label="Patient sex (sex-specific upper limit)">
      <label>
        <input type="radio" class="radio-input" name="ecg-sex" value="male" bind:group={s.sex} />
        Male (normal &lt; 450 ms)
      </label>
      <label>
        <input type="radio" class="radio-input" name="ecg-sex" value="female" bind:group={s.sex} />
        Female (normal &lt; 460 ms)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Currently taking QT-prolonging medication(s)?">
    <RadioGroup label="Currently taking QT-prolonging medication(s)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="ecg-qtProlongingMeds"
          value="no"
          bind:group={s.qtProlongingMeds}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="ecg-qtProlongingMeds"
          value="yes"
          bind:group={s.qtProlongingMeds}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
