<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.monitoring;
</script>

<Fieldset legend="Step 4 of 5 — Observations &amp; transfusion reactions">
  <p class="hint">
    Record baseline, 15-minute, 4-hour completion window, and any suspected adverse reaction.
  </p>

  <Field label="Baseline pre-transfusion vitals recorded (within 60 min)?">
    <RadioGroup label="Baseline pre-transfusion vitals recorded (within 60 min)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="monitoring-baselineObsRecorded"
          value="yes"
          bind:group={s.baselineObsRecorded}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="monitoring-baselineObsRecorded"
          value="no"
          bind:group={s.baselineObsRecorded}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="15-minute post-start vitals recorded?">
    <RadioGroup label="15-minute post-start vitals recorded?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="monitoring-fifteenMinObsRecorded"
          value="yes"
          bind:group={s.fifteenMinObsRecorded}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="monitoring-fifteenMinObsRecorded"
          value="no"
          bind:group={s.fifteenMinObsRecorded}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Completed within 4 hours of removal from controlled storage?">
    <RadioGroup label="Completed within 4 hours of removal from controlled storage?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="monitoring-withinFourHourWindow"
          value="yes"
          bind:group={s.withinFourHourWindow}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="monitoring-withinFourHourWindow"
          value="no"
          bind:group={s.withinFourHourWindow}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Suspected acute transfusion reaction">
    <RadioGroup label="Suspected acute transfusion reaction">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="monitoring-reactionSeverity"
          value="none"
          bind:group={s.reactionSeverity}
        />
        None
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="monitoring-reactionSeverity"
          value="mild-febrile-allergic"
          bind:group={s.reactionSeverity}
        />
        Mild febrile (&lt;1.5 C rise) or localized urticaria
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="monitoring-reactionSeverity"
          value="severe-or-anaphylaxis"
          bind:group={s.reactionSeverity}
        />
        Severe (hypotension, rigors, dyspnoea, chest/loin pain, bronchospasm, haemoglobinuria)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
