<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.work;
</script>

<Fieldset legend="Step 4 of 5 — Work capacity, leave schedule &amp; GINA attestation">
  <p class="hint">
    Specify essential-function impact, leave pattern, GINA exclusion, and provider signature.
  </p>

  <Field label="Is the employee unable to perform one or more essential job functions?">
    <RadioGroup label="Is the employee unable to perform one or more essential job functions?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="work-unableEssentialFunctions"
          value="yes"
          bind:group={s.unableEssentialFunctions}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="work-unableEssentialFunctions"
          value="no"
          bind:group={s.unableEssentialFunctions}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Leave schedule required" inputId="work-leaveScheduleType">
    <Select
      id="work-leaveScheduleType"
      label="Leave schedule required"
      bind:value={s.leaveScheduleType}
    >
      <option value="">— Select —</option>
      <option value="continuous">Continuous leave</option>
      <option value="intermittent">Intermittent leave (flare-ups / appointments)</option>
      <option value="reduced-schedule">Reduced work schedule</option>
      <option value="none">No leave required</option>
    </Select>
  </Field>

  <Field label="Confirmed no genetic information / family medical history disclosed (GINA)?">
    <RadioGroup label="Confirmed no genetic information / family medical history disclosed (GINA)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="work-ginaGeneticInfoExcluded"
          value="yes"
          bind:group={s.ginaGeneticInfoExcluded}
        />
        Yes — excluded
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="work-ginaGeneticInfoExcluded"
          value="no"
          bind:group={s.ginaGeneticInfoExcluded}
        />
        No — review needed
      </label>
    </RadioGroup>
  </Field>

  <Field label="Healthcare provider certification signed and dated?">
    <RadioGroup label="Healthcare provider certification signed and dated?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="work-providerSigned"
          value="yes"
          bind:group={s.providerSigned}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="work-providerSigned"
          value="no"
          bind:group={s.providerSigned}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
