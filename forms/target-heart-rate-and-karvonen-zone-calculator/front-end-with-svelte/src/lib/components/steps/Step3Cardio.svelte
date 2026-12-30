<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.cardio;
</script>

<Fieldset legend="Step 3 of 4 — Heart rate &amp; training intensity inputs">
  <p class="hint">
    Use Borg RPE (11–14) alongside Karvonen HR if the patient is taking beta-blockers.
  </p>

  <Field label="Age (years)" inputId="cardio-ageYears">
    <NumberInput
      id="cardio-ageYears"
      label="Age (years)"
      min={12}
      max={100}
      step={1}
      bind:value={s.ageYears}
    />
  </Field>

  <Field label="Resting heart rate (bpm)" inputId="cardio-restingHeartRateBpm">
    <NumberInput
      id="cardio-restingHeartRateBpm"
      label="Resting heart rate (bpm)"
      min={35}
      max={160}
      step={1}
      bind:value={s.restingHeartRateBpm}
    />
  </Field>

  <Field
    label="Target exercise intensity (% Heart Rate Reserve, 40–95%)"
    inputId="cardio-targetIntensityPct"
  >
    <NumberInput
      id="cardio-targetIntensityPct"
      label="Target exercise intensity (% Heart Rate Reserve, 40–95%)"
      min={40}
      max={95}
      step={5}
      bind:value={s.targetIntensityPct}
    />
  </Field>

  <Field label="Taking beta-blocker or rate-limiting medication?">
    <RadioGroup label="Taking beta-blocker or rate-limiting medication?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cardio-onBetaBlocker"
          value="no"
          bind:group={s.onBetaBlocker}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cardio-onBetaBlocker"
          value="yes"
          bind:group={s.onBetaBlocker}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
