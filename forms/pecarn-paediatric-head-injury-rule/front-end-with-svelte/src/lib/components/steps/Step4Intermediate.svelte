<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.intermediate;
</script>

<Fieldset legend="Step 4 of 5 — Intermediate-risk predictors">
  <p class="hint">Complete the predictors matching the child's age cohort.</p>

  <Field label="(Under 2y) Occipital, parietal, or temporal scalp haematoma?">
    <RadioGroup label="(Under 2y) Occipital, parietal, or temporal scalp haematoma?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-nonFrontalHaematoma"
          value="no"
          bind:group={s.nonFrontalHaematoma}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-nonFrontalHaematoma"
          value="yes"
          bind:group={s.nonFrontalHaematoma}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="(Under 2y) Loss of consciousness &gt;= 5 seconds?">
    <RadioGroup label="(Under 2y) Loss of consciousness &gt;= 5 seconds?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-locFiveSecOrMore"
          value="no"
          bind:group={s.locFiveSecOrMore}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-locFiveSecOrMore"
          value="yes"
          bind:group={s.locFiveSecOrMore}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="(Under 2y) Not acting normally according to parent?">
    <RadioGroup label="(Under 2y) Not acting normally according to parent?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-notActingNormallyPerParent"
          value="no"
          bind:group={s.notActingNormallyPerParent}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-notActingNormallyPerParent"
          value="yes"
          bind:group={s.notActingNormallyPerParent}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="(2y and older) Any history of loss of consciousness?">
    <RadioGroup label="(2y and older) Any history of loss of consciousness?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-anyLoc"
          value="no"
          bind:group={s.anyLoc}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-anyLoc"
          value="yes"
          bind:group={s.anyLoc}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="(2y and older) History of vomiting?">
    <RadioGroup label="(2y and older) History of vomiting?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-historyOfVomiting"
          value="no"
          bind:group={s.historyOfVomiting}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-historyOfVomiting"
          value="yes"
          bind:group={s.historyOfVomiting}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="(2y and older) Severe headache?">
    <RadioGroup label="(2y and older) Severe headache?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-severeHeadache"
          value="no"
          bind:group={s.severeHeadache}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-severeHeadache"
          value="yes"
          bind:group={s.severeHeadache}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="(All ages) Severe mechanism of injury (MVC with ejection/death/rollover, pedestrian/cyclist without helmet, fall &gt;0.9 m [&lt;2y] or &gt;1.5 m [&gt;=2y], high-impact object)?"
  >
    <RadioGroup
      label="(All ages) Severe mechanism of injury (MVC with ejection/death/rollover, pedestrian/cyclist without helmet, fall &gt;0.9 m [&lt;2y] or &gt;1.5 m [&gt;=2y], high-impact object)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-severeMechanism"
          value="no"
          bind:group={s.severeMechanism}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="intermediate-severeMechanism"
          value="yes"
          bind:group={s.severeMechanism}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
