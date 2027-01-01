<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.d4;
</script>

<Fieldset legend="Step 3 of 4 — DVLA D4 examination sections">
  <p class="hint">
    Confirm whether the applicant meets UK Group 2 vocational driving standards in each section.
  </p>

  <Field
    label="Section 1 — Vision (Snellen &gt;=6/7.5 better eye, &gt;=6/60 worse eye, full Group 2 visual field)?"
  >
    <RadioGroup
      label="Section 1 — Vision (Snellen &gt;=6/7.5 better eye, &gt;=6/60 worse eye, full Group 2 visual field)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-visionStandardMet"
          value="yes"
          bind:group={s.visionStandardMet}
        />
        Yes — meets standard
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-visionStandardMet"
          value="no"
          bind:group={s.visionStandardMet}
        />
        No — fails / specialist check needed
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Section 2 — Nervous system clear (no seizure, stroke/TIA, blackouts, Parkinson's, dementia)?"
  >
    <RadioGroup
      label="Section 2 — Nervous system clear (no seizure, stroke/TIA, blackouts, Parkinson's, dementia)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-neurologicalClear"
          value="yes"
          bind:group={s.neurologicalClear}
        />
        Yes — clear
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-neurologicalClear"
          value="no"
          bind:group={s.neurologicalClear}
        />
        No — reportable history
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Section 4–5 — Cardiac &amp; BP clear (resting BP persistently &lt;180/100 mmHg, no disqualifying ACS/arrhythmia/ICD)?"
  >
    <RadioGroup
      label="Section 4–5 — Cardiac &amp; BP clear (resting BP persistently &lt;180/100 mmHg, no disqualifying ACS/arrhythmia/ICD)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-cardiacBpClear"
          value="yes"
          bind:group={s.cardiacBpClear}
        />
        Yes — clear
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-cardiacBpClear"
          value="no"
          bind:group={s.cardiacBpClear}
        />
        No — uncontrolled BP or cardiac concern
      </label>
    </RadioGroup>
  </Field>

  <Field label="Section 3 — No untreated obstructive sleep apnoea or excessive daytime sleepiness?">
    <RadioGroup
      label="Section 3 — No untreated obstructive sleep apnoea or excessive daytime sleepiness?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-sleepApnoeaControlled"
          value="yes"
          bind:group={s.sleepApnoeaControlled}
        />
        Yes — clear / controlled
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-sleepApnoeaControlled"
          value="no"
          bind:group={s.sleepApnoeaControlled}
        />
        No — suspected or uncontrolled
      </label>
    </RadioGroup>
  </Field>

  <Field label="Section 6 — Psychiatric &amp; alcohol/substance history clear?">
    <RadioGroup label="Section 6 — Psychiatric &amp; alcohol/substance history clear?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-psychiatricSubstanceClear"
          value="yes"
          bind:group={s.psychiatricSubstanceClear}
        />
        Yes — clear
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-psychiatricSubstanceClear"
          value="no"
          bind:group={s.psychiatricSubstanceClear}
        />
        No — reportable concern
      </label>
    </RadioGroup>
  </Field>

  <Field label="Section 7 — General &amp; musculoskeletal function adequate for HGV/PCV controls?">
    <RadioGroup
      label="Section 7 — General &amp; musculoskeletal function adequate for HGV/PCV controls?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-musculoskeletalClear"
          value="yes"
          bind:group={s.musculoskeletalClear}
        />
        Yes — adequate
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-musculoskeletalClear"
          value="no"
          bind:group={s.musculoskeletalClear}
        />
        No — assessment needed
      </label>
    </RadioGroup>
  </Field>

  <Field label="Diabetes mellitus — treatment and Group 2 standard">
    <RadioGroup label="Diabetes mellitus — treatment and Group 2 standard">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-diabetesStatus"
          value="none-or-diet"
          bind:group={s.diabetesStatus}
        />
        No diabetes, or diet alone
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-diabetesStatus"
          value="other-medication"
          bind:group={s.diabetesStatus}
        />
        Treated with medication that does not cause hypoglycaemia (notify DVLA)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-diabetesStatus"
          value="insulin-or-hypo-risk"
          bind:group={s.diabetesStatus}
        />
        Insulin, sulfonylurea or glinide, meeting the Group 2 standard (notify DVLA)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="d4-diabetesStatus"
          value="standard-not-met"
          bind:group={s.diabetesStatus}
        />
        Severe hypoglycaemia in the last 12 months, reduced awareness, or a disqualifying complication
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
