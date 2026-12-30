<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.gds;
</script>

<Fieldset legend="Step 3 of 4 — GDS-15 questionnaire (past week)">
  <p class="hint">Choose the best Yes/No answer for how you felt over the past week.</p>

  <Field label="1. Are you basically satisfied with your life?">
    <RadioGroup label="1. Are you basically satisfied with your life?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q1Satisfied"
          value="yes"
          bind:group={s.q1Satisfied}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q1Satisfied"
          value="no"
          bind:group={s.q1Satisfied}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Have you dropped many of your activities and interests?">
    <RadioGroup label="2. Have you dropped many of your activities and interests?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q2DroppedActivities"
          value="yes"
          bind:group={s.q2DroppedActivities}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q2DroppedActivities"
          value="no"
          bind:group={s.q2DroppedActivities}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. Do you feel that your life is empty?">
    <RadioGroup label="3. Do you feel that your life is empty?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q3LifeEmpty"
          value="yes"
          bind:group={s.q3LifeEmpty}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q3LifeEmpty"
          value="no"
          bind:group={s.q3LifeEmpty}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. Do you often get bored?">
    <RadioGroup label="4. Do you often get bored?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q4OftenBored"
          value="yes"
          bind:group={s.q4OftenBored}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q4OftenBored"
          value="no"
          bind:group={s.q4OftenBored}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="5. Are you in good spirits most of the time?">
    <RadioGroup label="5. Are you in good spirits most of the time?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q5GoodSpirits"
          value="yes"
          bind:group={s.q5GoodSpirits}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q5GoodSpirits"
          value="no"
          bind:group={s.q5GoodSpirits}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="6. Are you afraid that something bad is going to happen to you?">
    <RadioGroup label="6. Are you afraid that something bad is going to happen to you?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q6AfraidBad"
          value="yes"
          bind:group={s.q6AfraidBad}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q6AfraidBad"
          value="no"
          bind:group={s.q6AfraidBad}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="7. Do you feel happy most of the time?">
    <RadioGroup label="7. Do you feel happy most of the time?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q7FeelHappy"
          value="yes"
          bind:group={s.q7FeelHappy}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q7FeelHappy"
          value="no"
          bind:group={s.q7FeelHappy}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="8. Do you often feel helpless?">
    <RadioGroup label="8. Do you often feel helpless?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q8FeelHelpless"
          value="yes"
          bind:group={s.q8FeelHelpless}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q8FeelHelpless"
          value="no"
          bind:group={s.q8FeelHelpless}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="9. Do you prefer to stay at home rather than going out and doing new things?">
    <RadioGroup
      label="9. Do you prefer to stay at home rather than going out and doing new things?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q9StayHome"
          value="yes"
          bind:group={s.q9StayHome}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q9StayHome"
          value="no"
          bind:group={s.q9StayHome}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="10. Do you feel you have more problems with memory than most?">
    <RadioGroup label="10. Do you feel you have more problems with memory than most?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q10MemoryProblems"
          value="yes"
          bind:group={s.q10MemoryProblems}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q10MemoryProblems"
          value="no"
          bind:group={s.q10MemoryProblems}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="11. Do you think it is wonderful to be alive now?">
    <RadioGroup label="11. Do you think it is wonderful to be alive now?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q11WonderfulAlive"
          value="yes"
          bind:group={s.q11WonderfulAlive}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q11WonderfulAlive"
          value="no"
          bind:group={s.q11WonderfulAlive}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="12. Do you feel pretty worthless the way you are now?">
    <RadioGroup label="12. Do you feel pretty worthless the way you are now?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q12FeelWorthless"
          value="yes"
          bind:group={s.q12FeelWorthless}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q12FeelWorthless"
          value="no"
          bind:group={s.q12FeelWorthless}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="13. Do you feel full of energy?">
    <RadioGroup label="13. Do you feel full of energy?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q13FullOfEnergy"
          value="yes"
          bind:group={s.q13FullOfEnergy}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q13FullOfEnergy"
          value="no"
          bind:group={s.q13FullOfEnergy}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="14. Do you feel that your situation is hopeless?">
    <RadioGroup label="14. Do you feel that your situation is hopeless?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q14Hopeless"
          value="yes"
          bind:group={s.q14Hopeless}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q14Hopeless"
          value="no"
          bind:group={s.q14Hopeless}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="15. Do you think that most people are better off than you are?">
    <RadioGroup label="15. Do you think that most people are better off than you are?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q15OthersBetterOff"
          value="yes"
          bind:group={s.q15OthersBetterOff}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="gds-q15OthersBetterOff"
          value="no"
          bind:group={s.q15OthersBetterOff}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
