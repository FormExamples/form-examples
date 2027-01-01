<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.bp;
</script>

<Fieldset legend="Step 3 of 4 — Days 2–5 daily home BP averages (Day 1 discarded)">
  <p class="hint">
    Discard Day 1 readings per NICE NG136; enter daily AM/PM average SBP and DBP for Days 2 through
    5.
  </p>

  <Field label="Day 2 average systolic BP (mmHg)" inputId="bp-day2Sbp">
    <NumberInput
      id="bp-day2Sbp"
      label="Day 2 average systolic BP (mmHg)"
      min={40}
      max={300}
      step={1}
      bind:value={s.day2Sbp}
    />
  </Field>

  <Field label="Day 2 average diastolic BP (mmHg)" inputId="bp-day2Dbp">
    <NumberInput
      id="bp-day2Dbp"
      label="Day 2 average diastolic BP (mmHg)"
      min={20}
      max={200}
      step={1}
      bind:value={s.day2Dbp}
    />
  </Field>

  <Field label="Day 3 average systolic BP (mmHg)" inputId="bp-day3Sbp">
    <NumberInput
      id="bp-day3Sbp"
      label="Day 3 average systolic BP (mmHg)"
      min={40}
      max={300}
      step={1}
      bind:value={s.day3Sbp}
    />
  </Field>

  <Field label="Day 3 average diastolic BP (mmHg)" inputId="bp-day3Dbp">
    <NumberInput
      id="bp-day3Dbp"
      label="Day 3 average diastolic BP (mmHg)"
      min={20}
      max={200}
      step={1}
      bind:value={s.day3Dbp}
    />
  </Field>

  <Field label="Day 4 average systolic BP (mmHg)" inputId="bp-day4Sbp">
    <NumberInput
      id="bp-day4Sbp"
      label="Day 4 average systolic BP (mmHg)"
      min={40}
      max={300}
      step={1}
      bind:value={s.day4Sbp}
    />
  </Field>

  <Field label="Day 4 average diastolic BP (mmHg)" inputId="bp-day4Dbp">
    <NumberInput
      id="bp-day4Dbp"
      label="Day 4 average diastolic BP (mmHg)"
      min={20}
      max={200}
      step={1}
      bind:value={s.day4Dbp}
    />
  </Field>

  <Field label="Day 5 average systolic BP (mmHg)" inputId="bp-day5Sbp">
    <NumberInput
      id="bp-day5Sbp"
      label="Day 5 average systolic BP (mmHg)"
      min={40}
      max={300}
      step={1}
      bind:value={s.day5Sbp}
    />
  </Field>

  <Field label="Day 5 average diastolic BP (mmHg)" inputId="bp-day5Dbp">
    <NumberInput
      id="bp-day5Dbp"
      label="Day 5 average diastolic BP (mmHg)"
      min={20}
      max={200}
      step={1}
      bind:value={s.day5Dbp}
    />
  </Field>
</Fieldset>
