<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.control;
</script>

<Fieldset legend="Step 3 of 6 — RCP Three Questions (past month)">
  <p class="hint">
    Validated Royal College of Physicians Three Questions for asthma symptom control.
  </p>

  <Field label="Have you had difficulty sleeping because of your asthma symptoms?">
    <RadioGroup label="Have you had difficulty sleeping because of your asthma symptoms?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="control-rcpDifficultySleeping"
          value="no"
          bind:group={s.rcpDifficultySleeping}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="control-rcpDifficultySleeping"
          value="yes"
          bind:group={s.rcpDifficultySleeping}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Have you had your usual asthma symptoms during the day?">
    <RadioGroup label="Have you had your usual asthma symptoms during the day?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="control-rcpDaytimeSymptoms"
          value="no"
          bind:group={s.rcpDaytimeSymptoms}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="control-rcpDaytimeSymptoms"
          value="yes"
          bind:group={s.rcpDaytimeSymptoms}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Has your asthma interfered with your usual activities?">
    <RadioGroup label="Has your asthma interfered with your usual activities?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="control-rcpActivityInterference"
          value="no"
          bind:group={s.rcpActivityInterference}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="control-rcpActivityInterference"
          value="yes"
          bind:group={s.rcpActivityInterference}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
