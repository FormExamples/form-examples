<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.fmla;
</script>

<Fieldset legend="Step 3 of 4 — WH-380-F provider certification criteria">
  <p class="hint">
    Complete Section III provider medical facts for the patient (employee's family member).
  </p>

  <Field label="Patient is employee's spouse, son/daughter, or parent?">
    <RadioGroup label="Patient is employee's spouse, son/daughter, or parent?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fmla-qualifyingFamilyRelationship"
          value="yes"
          bind:group={s.qualifyingFamilyRelationship}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fmla-qualifyingFamilyRelationship"
          value="no"
          bind:group={s.qualifyingFamilyRelationship}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Patient has a qualifying Serious Health Condition (29 CFR 825.113)?">
    <RadioGroup label="Patient has a qualifying Serious Health Condition (29 CFR 825.113)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fmla-seriousHealthCondition"
          value="yes"
          bind:group={s.seriousHealthCondition}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fmla-seriousHealthCondition"
          value="no"
          bind:group={s.seriousHealthCondition}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Patient requires care/assistance/transport from employee?">
    <RadioGroup label="Patient requires care/assistance/transport from employee?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fmla-careNeededFromEmployee"
          value="yes"
          bind:group={s.careNeededFromEmployee}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fmla-careNeededFromEmployee"
          value="no"
          bind:group={s.careNeededFromEmployee}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Certified care leave schedule">
    <RadioGroup label="Certified care leave schedule">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fmla-leaveSchedule"
          value="continuous"
          bind:group={s.leaveSchedule}
        />
        Continuous leave
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fmla-leaveSchedule"
          value="intermittent-or-reduced"
          bind:group={s.leaveSchedule}
        />
        Intermittent / reduced schedule
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fmla-leaveSchedule"
          value="none-needed"
          bind:group={s.leaveSchedule}
        />
        No leave clinically required
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
