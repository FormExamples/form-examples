<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.risk;
</script>

<Fieldset legend="Step 4 of 6 — Exacerbation &amp; reliever risk">
  <p class="hint">
    Screen for NRAD high-risk markers (SABA overuse, oral steroids, unscheduled care).
  </p>

  <Field label="Collected &gt;=3 SABA reliever inhalers in past 12 months?">
    <RadioGroup label="Collected &gt;=3 SABA reliever inhalers in past 12 months?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-sabaOveruse"
          value="no"
          bind:group={s.sabaOveruse}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-sabaOveruse"
          value="yes"
          bind:group={s.sabaOveruse}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Oral corticosteroid courses for asthma in past 12 months">
    <RadioGroup label="Oral corticosteroid courses for asthma in past 12 months">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-oralSteroidCourses"
          value="none"
          bind:group={s.oralSteroidCourses}
        />
        None (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-oralSteroidCourses"
          value="one"
          bind:group={s.oralSteroidCourses}
        />
        1 course (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-oralSteroidCourses"
          value="two-or-more"
          bind:group={s.oralSteroidCourses}
        />
        2 or more courses (+3)
      </label>
    </RadioGroup>
  </Field>

  <Field label="ED attendance or hospital admission for asthma in past 12 months?">
    <RadioGroup label="ED attendance or hospital admission for asthma in past 12 months?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-edOrHospitalAdmission"
          value="no"
          bind:group={s.edOrHospitalAdmission}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-edOrHospitalAdmission"
          value="yes"
          bind:group={s.edOrHospitalAdmission}
        />
        Yes (+3)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
