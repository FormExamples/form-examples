<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.lowRisk;
</script>

<Fieldset legend="Step 4 of 6 — Step 2 — Low-risk factors">
  <p class="hint">At least one YES is required before safely assessing active neck rotation.</p>

  <Field
    label="Simple rear-end MVC (excludes pushed into traffic, bus/truck, rollover, high speed)?"
  >
    <RadioGroup
      label="Simple rear-end MVC (excludes pushed into traffic, bus/truck, rollover, high speed)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-simpleRearEndMvc"
          value="no"
          bind:group={s.simpleRearEndMvc}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-simpleRearEndMvc"
          value="yes"
          bind:group={s.simpleRearEndMvc}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Sitting position in Emergency Department?">
    <RadioGroup label="Sitting position in Emergency Department?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-sittingPositionInEd"
          value="no"
          bind:group={s.sittingPositionInEd}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-sittingPositionInEd"
          value="yes"
          bind:group={s.sittingPositionInEd}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Ambulatory at any time since injury?">
    <RadioGroup label="Ambulatory at any time since injury?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-ambulatoryAtAnyTime"
          value="no"
          bind:group={s.ambulatoryAtAnyTime}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-ambulatoryAtAnyTime"
          value="yes"
          bind:group={s.ambulatoryAtAnyTime}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Delayed onset of neck pain (not immediate)?">
    <RadioGroup label="Delayed onset of neck pain (not immediate)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-delayedOnsetNeckPain"
          value="no"
          bind:group={s.delayedOnsetNeckPain}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-delayedOnsetNeckPain"
          value="yes"
          bind:group={s.delayedOnsetNeckPain}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Absence of midline cervical-spine tenderness?">
    <RadioGroup label="Absence of midline cervical-spine tenderness?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-absenceMidlineTenderness"
          value="no"
          bind:group={s.absenceMidlineTenderness}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="lowRisk-absenceMidlineTenderness"
          value="yes"
          bind:group={s.absenceMidlineTenderness}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
