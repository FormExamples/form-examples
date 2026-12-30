<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.heart;
</script>

<Fieldset legend="Step 3 of 4 — HEART Score domains">
  <p class="hint">Score each of the five HEART domains (0, 1, or 2 points).</p>

  <Field label="H — History">
    <RadioGroup label="H — History">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-history"
          value="slightly-suspicious"
          bind:group={s.history}
        />
        Slightly suspicious (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-history"
          value="moderately-suspicious"
          bind:group={s.history}
        />
        Moderately suspicious (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-history"
          value="highly-suspicious"
          bind:group={s.history}
        />
        Highly suspicious (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="E — ECG">
    <RadioGroup label="E — ECG">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-ecg"
          value="normal"
          bind:group={s.ecg}
        />
        Normal (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-ecg"
          value="nonspecific-repolarisation"
          bind:group={s.ecg}
        />
        Non-specific repolarization disturbance (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-ecg"
          value="significant-st-deviation"
          bind:group={s.ecg}
        />
        Significant ST-segment deviation (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="A — Age">
    <RadioGroup label="A — Age">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-ageBand"
          value="under-45"
          bind:group={s.ageBand}
        />
        &lt; 45 years (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-ageBand"
          value="45-to-64"
          bind:group={s.ageBand}
        />
        45–64 years (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-ageBand"
          value="65-or-older"
          bind:group={s.ageBand}
        />
        &gt;= 65 years (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="R — Risk factors (HTN, hyperlipidaemia, DM, obesity, smoking, FHx, or known atherosclerosis)"
  >
    <RadioGroup
      label="R — Risk factors (HTN, hyperlipidaemia, DM, obesity, smoking, FHx, or known atherosclerosis)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-riskFactors"
          value="none"
          bind:group={s.riskFactors}
        />
        No known risk factors (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-riskFactors"
          value="one-to-two"
          bind:group={s.riskFactors}
        />
        1–2 risk factors (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-riskFactors"
          value="three-or-atherosclerosis"
          bind:group={s.riskFactors}
        />
        &gt;=3 risk factors or known atherosclerosis (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="T — Initial troponin">
    <RadioGroup label="T — Initial troponin">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-troponin"
          value="normal"
          bind:group={s.troponin}
        />
        &lt;= Normal limit (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-troponin"
          value="one-to-three-x-uln"
          bind:group={s.troponin}
        />
        1–3x normal limit (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="heart-troponin"
          value="over-three-x-uln"
          bind:group={s.troponin}
        />
        &gt;3x normal limit (+2)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
