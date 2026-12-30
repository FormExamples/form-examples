<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.gad;
</script>

<Fieldset legend="Step 3 of 4 — Over the last 2 weeks, how often have you been bothered by...">
  <p class="hint">Rate each of the 7 anxiety items from 0 (Not at all) to 3 (Nearly every day).</p>

  <Field label="1. Feeling nervous, anxious, or on edge" inputId="gad-q1Nervous">
    <Select
      id="gad-q1Nervous"
      label="1. Feeling nervous, anxious, or on edge"
      bind:value={s.q1Nervous}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="2. Not being able to stop or control worrying" inputId="gad-q2UncontrollableWorry">
    <Select
      id="gad-q2UncontrollableWorry"
      label="2. Not being able to stop or control worrying"
      bind:value={s.q2UncontrollableWorry}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="3. Worrying too much about different things" inputId="gad-q3ExcessiveWorry">
    <Select
      id="gad-q3ExcessiveWorry"
      label="3. Worrying too much about different things"
      bind:value={s.q3ExcessiveWorry}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="4. Trouble relaxing" inputId="gad-q4TroubleRelaxing">
    <Select id="gad-q4TroubleRelaxing" label="4. Trouble relaxing" bind:value={s.q4TroubleRelaxing}>
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="5. Being so restless that it is hard to sit still" inputId="gad-q5Restless">
    <Select
      id="gad-q5Restless"
      label="5. Being so restless that it is hard to sit still"
      bind:value={s.q5Restless}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="6. Becoming easily annoyed or irritable" inputId="gad-q6Irritable">
    <Select
      id="gad-q6Irritable"
      label="6. Becoming easily annoyed or irritable"
      bind:value={s.q6Irritable}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>

  <Field label="7. Feeling afraid, as if something awful might happen" inputId="gad-q7Afraid">
    <Select
      id="gad-q7Afraid"
      label="7. Feeling afraid, as if something awful might happen"
      bind:value={s.q7Afraid}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Several days</option>
      <option value="2">2 — More than half the days</option>
      <option value="3">3 — Nearly every day</option>
    </Select>
  </Field>
</Fieldset>
