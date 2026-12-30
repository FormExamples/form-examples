<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.highRisk;
</script>

<Fieldset legend="Step 3 of 5 — High-risk predictors">
  <p class="hint">Any YES recommends urgent head CT (~4.3–4.4% ciTBI risk).</p>

  <Field
    label="GCS &lt; 15 or other signs of altered mental status (agitation, somnolence, repetitive questioning, slow response)?"
  >
    <RadioGroup
      label="GCS &lt; 15 or other signs of altered mental status (agitation, somnolence, repetitive questioning, slow response)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-gcsUnder15OrAms"
          value="no"
          bind:group={s.gcsUnder15OrAms}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-gcsUnder15OrAms"
          value="yes"
          bind:group={s.gcsUnder15OrAms}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="(Under 2y) Palpable skull fracture?">
    <RadioGroup label="(Under 2y) Palpable skull fracture?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-palpableSkullFracture"
          value="no"
          bind:group={s.palpableSkullFracture}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-palpableSkullFracture"
          value="yes"
          bind:group={s.palpableSkullFracture}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="(2y and older) Signs of basilar skull fracture?">
    <RadioGroup label="(2y and older) Signs of basilar skull fracture?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-basilarSkullFractureSign"
          value="no"
          bind:group={s.basilarSkullFractureSign}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-basilarSkullFractureSign"
          value="yes"
          bind:group={s.basilarSkullFractureSign}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
