<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.request;
</script>

<Fieldset legend="Step 3 of 5 — Accommodation request">
  <p class="hint">
    Describe work-related functional limitations and requested reasonable accommodation(s).
  </p>

  <Field
    label="Work-related functional limitation(s) (diagnosis not required)"
    inputId="request-functionalLimitation"
  >
    <TextAreaInput
      autoResize
      id="request-functionalLimitation"
      label="Work-related functional limitation(s) (diagnosis not required)"
      placeholder=""
      bind:value={s.functionalLimitation}
    />
  </Field>

  <Field label="Requested reasonable accommodation(s)" inputId="request-requestedAccommodation">
    <TextAreaInput
      autoResize
      id="request-requestedAccommodation"
      label="Requested reasonable accommodation(s)"
      placeholder=""
      bind:value={s.requestedAccommodation}
    />
  </Field>

  <Field
    label="Does the limitation affect performing essential job functions or equal benefits of employment?"
  >
    <RadioGroup
      label="Does the limitation affect performing essential job functions or equal benefits of employment?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="request-affectsEssentialFunctions"
          value="yes"
          bind:group={s.affectsEssentialFunctions}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="request-affectsEssentialFunctions"
          value="no"
          bind:group={s.affectsEssentialFunctions}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
