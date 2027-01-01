<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.dols;
</script>

<Fieldset legend="Step 3 of 4 — Restrictions &amp; DoLS urgency">
  <p class="hint">
    Confirm the MCA 2005 capacity assessment and record the restrictions; no single factor decides
    (UK Supreme Court, 2 June 2026).
  </p>

  <Field
    label="Adult (&gt;= 18) assessed as lacking capacity to consent to care/accommodation arrangements (MCA 2005)"
  >
    <RadioGroup
      label="Adult (&gt;= 18) assessed as lacking capacity to consent to care/accommodation arrangements (MCA 2005)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dols-lacksCapacityForCare"
          value="no"
          bind:group={s.lacksCapacityForCare}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dols-lacksCapacityForCare"
          value="yes"
          bind:group={s.lacksCapacityForCare}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Subject to continuous supervision and control">
    <RadioGroup label="Subject to continuous supervision and control">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dols-continuousSupervision"
          value="no"
          bind:group={s.continuousSupervision}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dols-continuousSupervision"
          value="yes"
          bind:group={s.continuousSupervision}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Not free to leave (would be prevented if attempting to leave)">
    <RadioGroup label="Not free to leave (would be prevented if attempting to leave)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dols-notFreeToLeave"
          value="no"
          bind:group={s.notFreeToLeave}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dols-notFreeToLeave"
          value="yes"
          bind:group={s.notFreeToLeave}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Deprivation of liberty is already occurring or imminent (requires 7-day Urgent Authorization)"
  >
    <RadioGroup
      label="Deprivation of liberty is already occurring or imminent (requires 7-day Urgent Authorization)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dols-alreadyDeprivedUrgent"
          value="no"
          bind:group={s.alreadyDeprivedUrgent}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dols-alreadyDeprivedUrgent"
          value="yes"
          bind:group={s.alreadyDeprivedUrgent}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
