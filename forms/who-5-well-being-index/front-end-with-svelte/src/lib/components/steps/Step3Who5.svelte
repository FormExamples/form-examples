<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.who5;
</script>

<Fieldset legend="Step 3 of 4 — WHO-5 statements (over the last 2 weeks)">
  <p class="hint">
    Rate how closely each statement reflects how you have felt over the past two weeks.
  </p>

  <Field label="1. I have felt cheerful and in good spirits" inputId="who5-cheerfulGoodSpirits">
    <Select
      id="who5-cheerfulGoodSpirits"
      label="1. I have felt cheerful and in good spirits"
      bind:value={s.cheerfulGoodSpirits}
    >
      <option value="">— Select —</option>
      <option value="5">5 — All of the time</option>
      <option value="4">4 — Most of the time</option>
      <option value="3">3 — More than half of the time</option>
      <option value="2">2 — Less than half of the time</option>
      <option value="1">1 — Some of the time</option>
      <option value="0">0 — At no time</option>
    </Select>
  </Field>

  <Field label="2. I have felt calm and relaxed" inputId="who5-calmRelaxed">
    <Select
      id="who5-calmRelaxed"
      label="2. I have felt calm and relaxed"
      bind:value={s.calmRelaxed}
    >
      <option value="">— Select —</option>
      <option value="5">5 — All of the time</option>
      <option value="4">4 — Most of the time</option>
      <option value="3">3 — More than half of the time</option>
      <option value="2">2 — Less than half of the time</option>
      <option value="1">1 — Some of the time</option>
      <option value="0">0 — At no time</option>
    </Select>
  </Field>

  <Field label="3. I have felt active and vigorous" inputId="who5-activeVigorous">
    <Select
      id="who5-activeVigorous"
      label="3. I have felt active and vigorous"
      bind:value={s.activeVigorous}
    >
      <option value="">— Select —</option>
      <option value="5">5 — All of the time</option>
      <option value="4">4 — Most of the time</option>
      <option value="3">3 — More than half of the time</option>
      <option value="2">2 — Less than half of the time</option>
      <option value="1">1 — Some of the time</option>
      <option value="0">0 — At no time</option>
    </Select>
  </Field>

  <Field label="4. I woke up feeling fresh and rested" inputId="who5-wokeFreshRested">
    <Select
      id="who5-wokeFreshRested"
      label="4. I woke up feeling fresh and rested"
      bind:value={s.wokeFreshRested}
    >
      <option value="">— Select —</option>
      <option value="5">5 — All of the time</option>
      <option value="4">4 — Most of the time</option>
      <option value="3">3 — More than half of the time</option>
      <option value="2">2 — Less than half of the time</option>
      <option value="1">1 — Some of the time</option>
      <option value="0">0 — At no time</option>
    </Select>
  </Field>

  <Field
    label="5. My daily life has been filled with things that interest me"
    inputId="who5-dailyLifeInteresting"
  >
    <Select
      id="who5-dailyLifeInteresting"
      label="5. My daily life has been filled with things that interest me"
      bind:value={s.dailyLifeInteresting}
    >
      <option value="">— Select —</option>
      <option value="5">5 — All of the time</option>
      <option value="4">4 — Most of the time</option>
      <option value="3">3 — More than half of the time</option>
      <option value="2">2 — Less than half of the time</option>
      <option value="1">1 — Some of the time</option>
      <option value="0">0 — At no time</option>
    </Select>
  </Field>
</Fieldset>
