<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.msp;
</script>

<Fieldset legend="Step 5 of 6 — Making Safeguarding Personal">
  <p class="hint">Record the adult's consent and desired outcomes.</p>

  <Field label="Has the adult consented to this safeguarding referral?">
    <RadioGroup label="Has the adult consented to this safeguarding referral?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="msp-adultConsentGiven"
          value="yes"
          bind:group={s.adultConsentGiven}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="msp-adultConsentGiven"
          value="no"
          bind:group={s.adultConsentGiven}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="msp-adultConsentGiven"
          value="lacks-capacity"
          bind:group={s.adultConsentGiven}
        />
        Lacks capacity to consent (best interests)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Adult's wishes and desired outcomes" inputId="msp-desiredOutcome">
    <TextAreaInput
      autoResize
      id="msp-desiredOutcome"
      label="Adult's wishes and desired outcomes"
      placeholder=""
      bind:value={s.desiredOutcome}
    />
  </Field>
</Fieldset>
