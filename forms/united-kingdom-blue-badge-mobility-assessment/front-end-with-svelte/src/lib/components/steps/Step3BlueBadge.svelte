<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.bb;
</script>

<Fieldset legend="Step 3 of 4 — DfT Blue Badge eligibility criteria">
  <p class="hint">
    Assess automatic entitlement, enduring physical walking difficulty, and non-visible disability
    journey risks.
  </p>

  <p class="hint">
    Automatic: PIP 8 or more points for moving around; PIP 10 points under descriptor E of planning
    and following journeys (any other score there, including 12, is not automatic); higher rate DLA
    mobility; registered severely sight impaired; War Pensioners' Mobility Supplement; or AFCS
    tariff 1 to 8 with a permanent walking disability.
  </p>

  <Field label="Meets automatic statutory Blue Badge criteria (PIP/DLA/Severely Sight Impaired)?">
    <RadioGroup
      label="Meets automatic statutory Blue Badge criteria (PIP/DLA/Severely Sight Impaired)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bb-automaticEligibility"
          value="no"
          bind:group={s.automaticEligibility}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bb-automaticEligibility"
          value="yes"
          bind:group={s.automaticEligibility}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Physical walking difficulty">
    <RadioGroup label="Physical walking difficulty">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bb-walkingDifficulty"
          value="none"
          bind:group={s.walkingDifficulty}
        />
        None
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bb-walkingDifficulty"
          value="mild-discomfort"
          bind:group={s.walkingDifficulty}
        />
        Mild discomfort only
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bb-walkingDifficulty"
          value="considerable-difficulty-or-unable"
          bind:group={s.walkingDifficulty}
        />
        Unable to walk or very considerable difficulty walking
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Non-visible disability causing overwhelming distress or serious safety risk during journeys?"
  >
    <RadioGroup
      label="Non-visible disability causing overwhelming distress or serious safety risk during journeys?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bb-nonVisibleDisability"
          value="no"
          bind:group={s.nonVisibleDisability}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bb-nonVisibleDisability"
          value="yes"
          bind:group={s.nonVisibleDisability}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Condition is enduring and substantial (expected &gt;= 3 years)?">
    <RadioGroup label="Condition is enduring and substantial (expected &gt;= 3 years)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bb-enduringThreeYears"
          value="yes"
          bind:group={s.enduringThreeYears}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bb-enduringThreeYears"
          value="no"
          bind:group={s.enduringThreeYears}
        />
        No (&lt; 3 years / temporary)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
