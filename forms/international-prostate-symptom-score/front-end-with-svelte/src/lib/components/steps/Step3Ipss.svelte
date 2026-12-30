<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.ipss;
</script>

<Fieldset legend="Step 3 of 4 — IPSS urinary symptoms (past month)">
  <p class="hint">Rate all 7 urinary symptoms (0–5) and Quality of Life (0–6).</p>

  <Field label="1. Incomplete emptying sensation" inputId="ipss-q1IncompleteEmptying">
    <Select
      id="ipss-q1IncompleteEmptying"
      label="1. Incomplete emptying sensation"
      bind:value={s.q1IncompleteEmptying}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Less than 1 in 5 times</option>
      <option value="2">2 — Less than half the time</option>
      <option value="3">3 — About half the time</option>
      <option value="4">4 — More than half the time</option>
      <option value="5">5 — Almost always</option>
    </Select>
  </Field>

  <Field label="2. Frequency (urinating again within 2 hours)" inputId="ipss-q2Frequency">
    <Select
      id="ipss-q2Frequency"
      label="2. Frequency (urinating again within 2 hours)"
      bind:value={s.q2Frequency}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Less than 1 in 5 times</option>
      <option value="2">2 — Less than half the time</option>
      <option value="3">3 — About half the time</option>
      <option value="4">4 — More than half the time</option>
      <option value="5">5 — Almost always</option>
    </Select>
  </Field>

  <Field label="3. Intermittency (stopping and starting)" inputId="ipss-q3Intermittency">
    <Select
      id="ipss-q3Intermittency"
      label="3. Intermittency (stopping and starting)"
      bind:value={s.q3Intermittency}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Less than 1 in 5 times</option>
      <option value="2">2 — Less than half the time</option>
      <option value="3">3 — About half the time</option>
      <option value="4">4 — More than half the time</option>
      <option value="5">5 — Almost always</option>
    </Select>
  </Field>

  <Field label="4. Urgency (difficulty postponing urination)" inputId="ipss-q4Urgency">
    <Select
      id="ipss-q4Urgency"
      label="4. Urgency (difficulty postponing urination)"
      bind:value={s.q4Urgency}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Less than 1 in 5 times</option>
      <option value="2">2 — Less than half the time</option>
      <option value="3">3 — About half the time</option>
      <option value="4">4 — More than half the time</option>
      <option value="5">5 — Almost always</option>
    </Select>
  </Field>

  <Field label="5. Weak urinary stream" inputId="ipss-q5WeakStream">
    <Select id="ipss-q5WeakStream" label="5. Weak urinary stream" bind:value={s.q5WeakStream}>
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Less than 1 in 5 times</option>
      <option value="2">2 — Less than half the time</option>
      <option value="3">3 — About half the time</option>
      <option value="4">4 — More than half the time</option>
      <option value="5">5 — Almost always</option>
    </Select>
  </Field>

  <Field label="6. Straining to begin urination" inputId="ipss-q6Straining">
    <Select
      id="ipss-q6Straining"
      label="6. Straining to begin urination"
      bind:value={s.q6Straining}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not at all</option>
      <option value="1">1 — Less than 1 in 5 times</option>
      <option value="2">2 — Less than half the time</option>
      <option value="3">3 — About half the time</option>
      <option value="4">4 — More than half the time</option>
      <option value="5">5 — Almost always</option>
    </Select>
  </Field>

  <Field label="7. Nocturia (times up per night to urinate)" inputId="ipss-q7Nocturia">
    <Select
      id="ipss-q7Nocturia"
      label="7. Nocturia (times up per night to urinate)"
      bind:value={s.q7Nocturia}
    >
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — 1 time</option>
      <option value="2">2 — 2 times</option>
      <option value="3">3 — 3 times</option>
      <option value="4">4 — 4 times</option>
      <option value="5">5 — 5 or more times</option>
    </Select>
  </Field>

  <Field
    label="8. Quality of life if urinary condition stayed the same (0–6)"
    inputId="ipss-q8QualityOfLife"
  >
    <Select
      id="ipss-q8QualityOfLife"
      label="8. Quality of life if urinary condition stayed the same (0–6)"
      bind:value={s.q8QualityOfLife}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Delighted</option>
      <option value="1">1 — Pleased</option>
      <option value="2">2 — Mostly satisfied</option>
      <option value="3">3 — Mixed</option>
      <option value="4">4 — Mostly dissatisfied</option>
      <option value="5">5 — Unhappy</option>
      <option value="6">6 — Terrible</option>
    </Select>
  </Field>
</Fieldset>
