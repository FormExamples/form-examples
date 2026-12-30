<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.phq;
</script>

<Fieldset legend="Step 3 of 4 — Over the last 2 weeks, how often have you been bothered by...">
  <p class="hint">Rate each of the 9 items from 0 (Not at all) to 3 (Nearly every day).</p>

  <Field label="1. Little interest or pleasure in doing things" inputId="phq-q1Anhedonia">
    <Select
      id="phq-q1Anhedonia"
      label="1. Little interest or pleasure in doing things"
      bind:value={s.q1Anhedonia}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="2. Feeling down, depressed, or hopeless" inputId="phq-q2DepressedMood">
    <Select
      id="phq-q2DepressedMood"
      label="2. Feeling down, depressed, or hopeless"
      bind:value={s.q2DepressedMood}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="3. Trouble falling or staying asleep, or sleeping too much" inputId="phq-q3Sleep">
    <Select
      id="phq-q3Sleep"
      label="3. Trouble falling or staying asleep, or sleeping too much"
      bind:value={s.q3Sleep}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="4. Feeling tired or having little energy" inputId="phq-q4Fatigue">
    <Select
      id="phq-q4Fatigue"
      label="4. Feeling tired or having little energy"
      bind:value={s.q4Fatigue}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="5. Poor appetite or overeating" inputId="phq-q5Appetite">
    <Select id="phq-q5Appetite" label="5. Poor appetite or overeating" bind:value={s.q5Appetite}>
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="6. Feeling bad about yourself — or that you are a failure" inputId="phq-q6Guilt">
    <Select
      id="phq-q6Guilt"
      label="6. Feeling bad about yourself — or that you are a failure"
      bind:value={s.q6Guilt}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field
    label="7. Trouble concentrating on things (reading, watching TV)"
    inputId="phq-q7Concentration"
  >
    <Select
      id="phq-q7Concentration"
      label="7. Trouble concentrating on things (reading, watching TV)"
      bind:value={s.q7Concentration}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="8. Moving/speaking slowly, or being fidgety/restless" inputId="phq-q8Psychomotor">
    <Select
      id="phq-q8Psychomotor"
      label="8. Moving/speaking slowly, or being fidgety/restless"
      bind:value={s.q8Psychomotor}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field
    label="9. Thoughts that you would be better off dead or of hurting yourself"
    inputId="phq-q9SelfHarm"
  >
    <Select
      id="phq-q9SelfHarm"
      label="9. Thoughts that you would be better off dead or of hurting yourself"
      bind:value={s.q9SelfHarm}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>
</Fieldset>
