<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.p7;
</script>

<Fieldset legend="Step 3 of 4 — PRISMA-7 questions (0–7)">
  <p class="hint">Answer all seven PRISMA-7 frailty screening questions.</p>

  <Field label="1. Are you older than 85 years?">
    <RadioGroup label="1. Are you older than 85 years?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-ageOver85"
          value="yes"
          bind:group={s.ageOver85}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-ageOver85"
          value="no"
          bind:group={s.ageOver85}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Are you male?">
    <RadioGroup label="2. Are you male?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-maleSex"
          value="yes"
          bind:group={s.maleSex}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-maleSex"
          value="no"
          bind:group={s.maleSex}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="3. In general, do you have any health problems that require you to limit your activities?"
  >
    <RadioGroup
      label="3. In general, do you have any health problems that require you to limit your activities?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-healthLimitsActivities"
          value="yes"
          bind:group={s.healthLimitsActivities}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-healthLimitsActivities"
          value="no"
          bind:group={s.healthLimitsActivities}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. Do you need someone to help you on a regular basis?">
    <RadioGroup label="4. Do you need someone to help you on a regular basis?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-needRegularHelp"
          value="yes"
          bind:group={s.needRegularHelp}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-needRegularHelp"
          value="no"
          bind:group={s.needRegularHelp}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="5. In general, do you have any health problems that require you to stay at home?">
    <RadioGroup
      label="5. In general, do you have any health problems that require you to stay at home?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-healthRequiresStayingHome"
          value="yes"
          bind:group={s.healthRequiresStayingHome}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-healthRequiresStayingHome"
          value="no"
          bind:group={s.healthRequiresStayingHome}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="6. In case of need, can you count on someone close to you? (No = +1 vulnerability)">
    <RadioGroup
      label="6. In case of need, can you count on someone close to you? (No = +1 vulnerability)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-canCountOnSomeone"
          value="yes"
          bind:group={s.canCountOnSomeone}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-canCountOnSomeone"
          value="no"
          bind:group={s.canCountOnSomeone}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="7. Do you regularly use a stick, walker, or wheelchair to move about?">
    <RadioGroup label="7. Do you regularly use a stick, walker, or wheelchair to move about?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-usesMobilityAid"
          value="yes"
          bind:group={s.usesMobilityAid}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="p7-usesMobilityAid"
          value="no"
          bind:group={s.usesMobilityAid}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
