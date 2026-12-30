<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.naranjo;
</script>

<Fieldset legend="Step 3 of 4 — Naranjo ADR Probability Scale (10 items)">
  <p class="hint">Answer all ten causality questions (Yes / No / Do not know).</p>

  <Field label="1. Are there previous conclusive reports on this reaction?">
    <RadioGroup label="1. Are there previous conclusive reports on this reaction?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-priorConclusiveReports"
          value="yes"
          bind:group={s.priorConclusiveReports}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-priorConclusiveReports"
          value="no"
          bind:group={s.priorConclusiveReports}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-priorConclusiveReports"
          value="unknown"
          bind:group={s.priorConclusiveReports}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Did the adverse event appear after the suspected drug was given?">
    <RadioGroup label="2. Did the adverse event appear after the suspected drug was given?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-appearedAfterDrug"
          value="yes"
          bind:group={s.appearedAfterDrug}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-appearedAfterDrug"
          value="no"
          bind:group={s.appearedAfterDrug}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-appearedAfterDrug"
          value="unknown"
          bind:group={s.appearedAfterDrug}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. Did the reaction improve when the drug was discontinued or antagonist given?">
    <RadioGroup
      label="3. Did the reaction improve when the drug was discontinued or antagonist given?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-improvedOnDiscontinuation"
          value="yes"
          bind:group={s.improvedOnDiscontinuation}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-improvedOnDiscontinuation"
          value="no"
          bind:group={s.improvedOnDiscontinuation}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-improvedOnDiscontinuation"
          value="unknown"
          bind:group={s.improvedOnDiscontinuation}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. Did the reaction reappear when the drug was readministered?">
    <RadioGroup label="4. Did the reaction reappear when the drug was readministered?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-reappearedOnRechallenge"
          value="yes"
          bind:group={s.reappearedOnRechallenge}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-reappearedOnRechallenge"
          value="no"
          bind:group={s.reappearedOnRechallenge}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-reappearedOnRechallenge"
          value="unknown"
          bind:group={s.reappearedOnRechallenge}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>

  <Field label="5. Are there alternative causes that could have caused the reaction?">
    <RadioGroup label="5. Are there alternative causes that could have caused the reaction?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-alternativeCausesPresent"
          value="yes"
          bind:group={s.alternativeCausesPresent}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-alternativeCausesPresent"
          value="no"
          bind:group={s.alternativeCausesPresent}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-alternativeCausesPresent"
          value="unknown"
          bind:group={s.alternativeCausesPresent}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>

  <Field label="6. Did the reaction reappear when a placebo was given?">
    <RadioGroup label="6. Did the reaction reappear when a placebo was given?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-reappearedWithPlacebo"
          value="yes"
          bind:group={s.reappearedWithPlacebo}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-reappearedWithPlacebo"
          value="no"
          bind:group={s.reappearedWithPlacebo}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-reappearedWithPlacebo"
          value="unknown"
          bind:group={s.reappearedWithPlacebo}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>

  <Field label="7. Was the drug detected in blood/fluids in toxic concentrations?">
    <RadioGroup label="7. Was the drug detected in blood/fluids in toxic concentrations?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-toxicDrugConcentration"
          value="yes"
          bind:group={s.toxicDrugConcentration}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-toxicDrugConcentration"
          value="no"
          bind:group={s.toxicDrugConcentration}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-toxicDrugConcentration"
          value="unknown"
          bind:group={s.toxicDrugConcentration}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>

  <Field label="8. Was the reaction more severe when dose increased or less severe when decreased?">
    <RadioGroup
      label="8. Was the reaction more severe when dose increased or less severe when decreased?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-doseResponseRelationship"
          value="yes"
          bind:group={s.doseResponseRelationship}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-doseResponseRelationship"
          value="no"
          bind:group={s.doseResponseRelationship}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-doseResponseRelationship"
          value="unknown"
          bind:group={s.doseResponseRelationship}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="9. Did the patient have a similar reaction to the same or similar drugs previously?"
  >
    <RadioGroup
      label="9. Did the patient have a similar reaction to the same or similar drugs previously?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-similarPriorReaction"
          value="yes"
          bind:group={s.similarPriorReaction}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-similarPriorReaction"
          value="no"
          bind:group={s.similarPriorReaction}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-similarPriorReaction"
          value="unknown"
          bind:group={s.similarPriorReaction}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>

  <Field label="10. Was the adverse event confirmed by objective evidence?">
    <RadioGroup label="10. Was the adverse event confirmed by objective evidence?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-confirmedByObjectiveEvidence"
          value="yes"
          bind:group={s.confirmedByObjectiveEvidence}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-confirmedByObjectiveEvidence"
          value="no"
          bind:group={s.confirmedByObjectiveEvidence}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="naranjo-confirmedByObjectiveEvidence"
          value="unknown"
          bind:group={s.confirmedByObjectiveEvidence}
        />
        Do not know / N/A
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
