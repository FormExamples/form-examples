<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.aud;
</script>

<Fieldset legend="Step 3 of 4 — WHO AUDIT 10 questions (0–40)">
  <p class="hint">Answer all 10 WHO AUDIT items regarding alcohol use over the past year.</p>

  <Field label="1. How often do you have a drink containing alcohol?" inputId="aud-q1Frequency">
    <Select
      id="aud-q1Frequency"
      label="1. How often do you have a drink containing alcohol?"
      bind:value={s.q1Frequency}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Never</option>
      <option value="1">1 — Monthly or less</option>
      <option value="2">2 — 2–4 times a month</option>
      <option value="3">3 — 2–3 times a week</option>
      <option value="4">4 — 4 or more times a week</option>
    </Select>
  </Field>

  <Field
    label="2. How many standard drinks on a typical drinking day?"
    inputId="aud-q2TypicalUnits"
  >
    <Select
      id="aud-q2TypicalUnits"
      label="2. How many standard drinks on a typical drinking day?"
      bind:value={s.q2TypicalUnits}
    >
      <option value="">— Select —</option>
      <option value="0">0 — 1 or 2</option>
      <option value="1">1 — 3 or 4</option>
      <option value="2">2 — 5 or 6</option>
      <option value="3">3 — 7 to 9</option>
      <option value="4">4 — 10 or more</option>
    </Select>
  </Field>

  <Field label="3. How often have you had 6+ drinks on one occasion?" inputId="aud-q3BingeFreq">
    <Select
      id="aud-q3BingeFreq"
      label="3. How often have you had 6+ drinks on one occasion?"
      bind:value={s.q3BingeFreq}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Never</option>
      <option value="1">1 — Less than monthly</option>
      <option value="2">2 — Monthly</option>
      <option value="3">3 — Weekly</option>
      <option value="4">4 — Daily or almost daily</option>
    </Select>
  </Field>

  <Field
    label="4. Unable to stop drinking once started (past year)?"
    inputId="aud-q4ImpairedControl"
  >
    <Select
      id="aud-q4ImpairedControl"
      label="4. Unable to stop drinking once started (past year)?"
      bind:value={s.q4ImpairedControl}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Never</option>
      <option value="1">1 — Less than monthly</option>
      <option value="2">2 — Monthly</option>
      <option value="3">3 — Weekly</option>
      <option value="4">4 — Daily or almost daily</option>
    </Select>
  </Field>

  <Field
    label="5. Failed to do what was normally expected because of drinking?"
    inputId="aud-q5FailedExpectations"
  >
    <Select
      id="aud-q5FailedExpectations"
      label="5. Failed to do what was normally expected because of drinking?"
      bind:value={s.q5FailedExpectations}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Never</option>
      <option value="1">1 — Less than monthly</option>
      <option value="2">2 — Monthly</option>
      <option value="3">3 — Weekly</option>
      <option value="4">4 — Daily or almost daily</option>
    </Select>
  </Field>

  <Field label="6. Needed a first drink in the morning to get going?" inputId="aud-q6MorningDrink">
    <Select
      id="aud-q6MorningDrink"
      label="6. Needed a first drink in the morning to get going?"
      bind:value={s.q6MorningDrink}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Never</option>
      <option value="1">1 — Less than monthly</option>
      <option value="2">2 — Monthly</option>
      <option value="3">3 — Weekly</option>
      <option value="4">4 — Daily or almost daily</option>
    </Select>
  </Field>

  <Field label="7. Feeling of guilt or remorse after drinking?" inputId="aud-q7GuiltRemorse">
    <Select
      id="aud-q7GuiltRemorse"
      label="7. Feeling of guilt or remorse after drinking?"
      bind:value={s.q7GuiltRemorse}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Never</option>
      <option value="1">1 — Less than monthly</option>
      <option value="2">2 — Monthly</option>
      <option value="3">3 — Weekly</option>
      <option value="4">4 — Daily or almost daily</option>
    </Select>
  </Field>

  <Field label="8. Unable to remember what happened the night before?" inputId="aud-q8Blackouts">
    <Select
      id="aud-q8Blackouts"
      label="8. Unable to remember what happened the night before?"
      bind:value={s.q8Blackouts}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Never</option>
      <option value="1">1 — Less than monthly</option>
      <option value="2">2 — Monthly</option>
      <option value="3">3 — Weekly</option>
      <option value="4">4 — Daily or almost daily</option>
    </Select>
  </Field>

  <Field
    label="9. Have you or someone else been injured because of your drinking?"
    inputId="aud-q9AlcoholInjury"
  >
    <Select
      id="aud-q9AlcoholInjury"
      label="9. Have you or someone else been injured because of your drinking?"
      bind:value={s.q9AlcoholInjury}
    >
      <option value="">— Select —</option>
      <option value="0">0 — No</option>
      <option value="2">2 — Yes, but not in the last year</option>
      <option value="4">4 — Yes, during the last year</option>
    </Select>
  </Field>

  <Field
    label="10. Has a relative, friend, or clinician been concerned about your drinking?"
    inputId="aud-q10OthersConcerned"
  >
    <Select
      id="aud-q10OthersConcerned"
      label="10. Has a relative, friend, or clinician been concerned about your drinking?"
      bind:value={s.q10OthersConcerned}
    >
      <option value="">— Select —</option>
      <option value="0">0 — No</option>
      <option value="2">2 — Yes, but not in the last year</option>
      <option value="4">4 — Yes, during the last year</option>
    </Select>
  </Field>
</Fieldset>
